const amqp = require('amqplib');

const ProducerService = {
  /**
   * Mengirim pesan ke queue RabbitMQ secara asinkron
   * @param {string} queue - Nama queue (misal: 'export:playlists')
   * @param {object} message - Data payload (biasanya object, misal: { playlistId, targetEmail })
   */
  sendMessage: async (queue, message) => {
    // Koneksi ke RabbitMQ pakai environment variable
    const connection = await amqp.connect(process.env.RABBITMQ_SERVER);
    const channel = await connection.createChannel();

    await channel.assertQueue(queue, { durable: true });
    channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)));

    // Tutup koneksi secara asynchronous supaya tidak blocking
    setTimeout(() => {
      channel.close();
      connection.close();
    }, 1000);
  }
};

module.exports = ProducerService;