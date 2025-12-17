// src/fabricClient.js
const path = require('path');
const fs = require('fs');
const { Gateway, Wallets } = require('fabric-network');
require('dotenv').config();

const CHANNEL_NAME = process.env.FABRIC_CHANNEL_NAME; // mychannel
const CHAINCODE_NAME = process.env.FABRIC_CHAINCODE_NAME; // trace
const ORG_NAME = process.env.FABRIC_ORG_NAME; // org0.example.com
const IDENTITY_LABEL = process.env.FABRIC_IDENTITY_LABEL; // admin

const AS_LOCALHOST = (process.env.FABRIC_AS_LOCALHOST || 'true') === 'true';

async function getContract() {
    // Ruta al connection profile
    const ccpPath = path.resolve(__dirname, '../fabric/connection.json');
    if (!fs.existsSync(ccpPath)) {
        throw new Error(`No se encontró el archivo de conexión en: ${ccpPath}`);
    }
    const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

    // Ruta al wallet
    const walletPath = path.resolve(__dirname, '../fabric/wallets', ORG_NAME);
    if (!fs.existsSync(walletPath)) {
        throw new Error(`No se encontró el wallet de la org en: ${walletPath}`);
    }
    const wallet = await Wallets.newFileSystemWallet(walletPath);

    const identity = await wallet.get(IDENTITY_LABEL);
    if (!identity) {
        throw new Error(
            `No existe la identidad "${IDENTITY_LABEL}" en el wallet de "${ORG_NAME}"`
        );
    }

    const gateway = new Gateway();
    await gateway.connect(ccp, {
        wallet,
        identity: IDENTITY_LABEL,
        discovery: {
            enabled: true,
            asLocalhost: AS_LOCALHOST,
        },
    });

    const network = await gateway.getNetwork(CHANNEL_NAME);
    const contract = network.getContract(CHAINCODE_NAME);

    return { contract, gateway };
}

module.exports = { getContract };
