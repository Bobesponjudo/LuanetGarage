// models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); // Para criptografar a senha

const userSchema = new mongoose.Schema({
    email: { 
        type: String, 
        required: [true, 'O email é obrigatório.'], 
        unique: true, 
        lowercase: true, 
        trim: true,
        match: [/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/, 'Por favor, use um email válido.'] // Validação de formato de email
    },
    password: { 
        type: String, 
        required: [true, 'A senha é obrigatória.'],
        minlength: [6, 'A senha deve ter no mínimo 6 caracteres.']
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    }
});

// Hash da senha antes de salvar
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

module.exports = mongoose.model('User', userSchema);