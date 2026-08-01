// Safaricom Daraja Sandbox client for STK Push.
// This is a starting skeleton; fill in the OAuth token exchange and
// STK Push request body once you have sandbox credentials in .env.

export async function getDarajaAccessToken() {
  const credentials = Buffer.from(
    `${process.env.DARAJA_CONSUMER_KEY}:${process.env.DARAJA_CONSUMER_SECRET}`
  ).toString('base64');

  const response = await fetch(
    `${process.env.DARAJA_BASE_URL}/oauth/v1/generate?grant_type=client_credentials`,
    {
      headers: { Authorization: `Basic ${credentials}` },
    }
  );

  const data = await response.json();
  return data.access_token;
}

export async function triggerStkPush({ phoneNumber, amount, accountReference }) {
  const accessToken = await getDarajaAccessToken();
  const timestamp = new Date()
    .toISOString()
    .replace(/[^0-9]/g, '')
    .slice(0, 14);

  const password = Buffer.from(
    `${process.env.DARAJA_SHORTCODE}${process.env.DARAJA_PASSKEY}${timestamp}`
  ).toString('base64');

  const body = {
    BusinessShortCode: process.env.DARAJA_SHORTCODE,
    Password: password,
    Timestamp: timestamp,
    TransactionType: 'CustomerPayBillOnline',
    Amount: amount,
    PartyA: phoneNumber,
    PartyB: process.env.DARAJA_SHORTCODE,
    PhoneNumber: phoneNumber,
    CallBackURL: process.env.DARAJA_CALLBACK_URL,
    AccountReference: accountReference,
    TransactionDesc: 'Project Bridge test payout',
  };

  const response = await fetch(
    `${process.env.DARAJA_BASE_URL}/mpesa/stkpush/v1/processrequest`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(body),
    }
  );

  return response.json();
}
