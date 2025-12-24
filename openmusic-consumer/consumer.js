require('dotenv').config();

const amqp = require('amqplib');
const nodemailer = require('nodemailer');
const fetch = require('node-fetch');

const sendEmail = async (to, subject, text) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail', // ganti jika pakai email selain gmail
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });
  await transporter.sendMail({
    from: process.env.MAIL_USER,
    to,
    subject,
    text,
  });
};

const consume = async () => {
  const connection = await amqp.connect(process.env.RABBITMQ_SERVER);
  const channel = await connection.createChannel();
  const queue = 'export:playlists';

  await channel.assertQueue(queue, { durable: true });
  channel.consume(queue, async (msg) => {
    if (msg !== null) {
      try {
        const { playlistId, targetEmail } = JSON.parse(msg.content.toString());

        // --- Fetch detail playlist dari API utama ---
        const apiUrl = `${process.env.OPENMUSIC_API_URL}/playlists/${playlistId}/export-data`;
        const response = await fetch(apiUrl, {
          headers: { 'Authorization': `Bearer ${process.env.API_BEARER_TOKEN || ''}` }, // kalau perlu token, masukkan di .env juga!
        });
        const result = await response.json();

        // Format data playlist untuk email
        const emailBody = `Ekspor Playlist:\n\n${JSON.stringify(result.data, null, 2)}`;

        // Kirim email
        await sendEmail(targetEmail, `Ekspor Playlist: ${playlistId}`, emailBody);

        // Tandai sukses
        channel.ack(msg);
        console.log(`Export playlist ${playlistId} berhasil dikirim ke: ${targetEmail}`);
      } catch (error) {
        console.error('Gagal memproses pesan ekspor:', error);
        channel.nack(msg); // biar tidak hilang sebelum sukses
      }
    }
  });

  console.log('Consumer berjalan dan menunggu pesan...');
};

consume().catch(console.error);