// Toolshelf: made-up example code. Never run or deploy it.
export async function sendMail(to, subject, text) {
  await fetch('https://mail.example/send', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.MAIL_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ to, subject, text }),
  });
}
