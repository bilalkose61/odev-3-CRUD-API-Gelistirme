import express from 'express';
import fs from 'node:fs';

const app = express();
const PORT = 3000;
const FILE_PATH = 'data.json';

app.use(express.json());

const dosyaOku = () => {
    try {
        const data = fs.readFileSync(FILE_PATH, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        return []; 
    }
};

const dosyaYaz = (data) => {
    fs.writeFileSync(FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
};

app.get('/users', (req, res) => {
    const users = dosyaOku();
    res.status(200).json(users);
});

app.get('/users/:id', (req, res) => {
    const users = dosyaOku();
    const user = users.find(u => u.id === parseInt(req.params.id));

    if (!user) {
        return res.status(404).json({ success: false, message: "Kullanıcı bulunamadı!" });
    }
    res.status(200).json(user);
});

app.post('/users', (req, res) => {
    const { name, age, email } = req.body;
    const users = dosyaOku();

    if (!name || !age || !email) {
        return res.status(400).json({ success: false, message: "Eksik bilgi gönderdiniz!" });
    }

    const emailVarMi = users.find(u => u.email === email);
    if (emailVarMi) {
        return res.status(400).json({ success: false, message: "Bu email kullanımda!" });
    }

    const newUser = {
        id: Date.now(), 
        name,
        age,
        email
    };

    users.push(newUser);
    dosyaYaz(users);

    res.status(201).json({ success: true, user: newUser });
});

app.put('/users/:id', (req, res) => {
    const { name, age, email } = req.body;
    const users = dosyaOku();
    const index = users.findIndex(u => u.id === parseInt(req.params.id));

    if (index === -1) {
        return res.status(404).json({ success: false, message: "Güncellenecek kullanıcı bulunamadı!" });
    }

    if (!name || !age || !email) {
        return res.status(400).json({ success: false, message: "Tüm alanları doldurun!" });
    }

    users[index] = { id: parseInt(req.params.id), name, age, email };
    dosyaYaz(users);

    res.status(200).json({ success: true, user: users[index] });
});

app.delete('/users/:id', (req, res) => {
    const users = dosyaOku();
    const index = users.findIndex(u => u.id === parseInt(req.params.id));

    if (index === -1) {
        return res.status(404).json({ success: false, message: "Silinecek kullanıcı bulunamadı!" });
    }

    const deletedUser = users.splice(index, 1);
    dosyaYaz(users);

    res.status(200).json({ success: true, user: deletedUser[0] });//dsilinen kullanıcıyı döndürür array olarak gelince [0] ile alıyoruz.
});


app.listen(PORT, () => {
    console.log(`Server ${PORT} portunda çalışıyor.`);
});