const { v4: uuidv4 } = require('uuid');
const Bcrypt = require('bcryptjs');

exports.getUuid = () => {
    return uuidv4();
}

exports.validatePassword = async (plainPassword, hashedPassword) => {
    if (!plainPassword || !hashedPassword) {
        return false;
    }
    return await Bcrypt.compareSync(plainPassword, hashedPassword);
}

exports.createPassword = async (plainPassword) => {
    const salt = await Bcrypt.genSaltSync(10);
    const hashedPassword = await Bcrypt.hashSync(plainPassword, salt);
    return hashedPassword;
}

exports.generateRandomPassword = async (length) => {
    let result = '';
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() *
            charactersLength));
    }
    return result;
}

exports.makeid = async (length) => {
    let result = [];
    const characters = '123456789';
    const charactersLength = characters.length;
    for (var i = 0; i < length; i++) {
        result.push(characters.charAt(Math.floor(Math.random() *
            charactersLength)));
    }
    return result.join('');
}