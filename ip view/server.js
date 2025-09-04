const express = require('express');
const fetch = require('node-fetch'); // Asegúrate de tener instalado node-fetch@2
const fs = require('fs');
const path = require('path');
const app = express();

// Configuración básica
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); // Sirve archivos estáticos desde la carpeta 'public'

// Crear directorio para el historial si no existe
const historialDir = path.join(__dirname, 'historialip');
if (!fs.existsSync(historialDir)) {
    fs.mkdirSync(historialDir, { recursive: true });
}

const saveFile = path.join(historialDir, 'ips.log'); // Cambié a .log para mejor organización

// Endpoint para obtener la IP pública (ahora en inglés y con mejor manejo de errores)
app.get('/get-ip', async (req, res) => {
    try {
        const response = await fetch('https://api.ipify.org?format=json');
        if (!response.ok) {
            throw new Error('Failed to fetch IP');
        }
        const data = await response.json();
        res.json({ ip: data.ip });
    } catch (err) {
        console.error('Error fetching IP:', err);
        res.status(500).json({ ip: 'Unknown' }); // Ahora en inglés
    }
});

// Endpoint para guardar la IP (mejorado)
app.post('/save-ip', (req, res) => {
    const { ip } = req.body;

    if (!ip) {
        return res.status(400).json({ error: 'IP not provided' }); // Mensaje en inglés
    }

    const timestamp = new Date().toISOString(); // Formato estándar para logs
    const logEntry = `[${timestamp}] IP: ${ip}\n`;

    fs.appendFile(saveFile, logEntry, (err) => {
        if (err) {
            console.error('Error saving IP:', err);
            return res.status(500).json({ error: 'Failed to save IP' }); // Mensaje en inglés
        }
        res.json({ status: 'IP saved successfully' }); // Respuesta en inglés
    });
});

// Rutas para los archivos HTML
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/geolocalizar.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'geolocalizar.html'));
});

// Endpoint para obtener el historial de IPs (opcional)
app.get('/ip-history', (req, res) => {
    fs.readFile(saveFile, 'utf8', (err, data) => {
        if (err) {
            if (err.code === 'ENOENT') {
                return res.status(404).json({ error: 'No IP history found' });
            }
            console.error('Error reading IP history:', err);
            return res.status(500).json({ error: 'Failed to read IP history' });
        }
        res.type('text').send(data);
    });
});

// Manejo de errores 404
app.use((req, res) => {
    res.status(404).sendFile(path.join(__dirname, 'public', '404.html')); // Crea un 404.html básico
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
