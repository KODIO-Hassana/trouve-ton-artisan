// Importation de nodemailer (envoi d'e-mails) et du pool de connexions MySQL
const nodemailer = require('nodemailer');
const db = require('../config/db');

// Expression régulière simple pour vérifier la syntaxe d'une adresse e-mail
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Contrôleur chargé d'enregistrer un message en base de données et d'envoyer une notification e-mail
exports.sendEmail = async (req, res) => {
    // 1. Récupération des données envoyées par le formulaire React
    // Note : "objet" et "id_artisan" sont optionnels pour rester compatible avec le formulaire actuel
    const { nom, email, objet, message, id_artisan } = req.body;

    // Nettoyage des chaînes de caractères (suppression des espaces inutiles en début/fin)
    const nomNettoye = typeof nom === 'string' ? nom.trim() : '';
    const emailNettoye = typeof email === 'string' ? email.trim() : '';
    const messageNettoye = typeof message === 'string' ? message.trim() : '';
    const objetNettoye =
        typeof objet === 'string' && objet.trim() !== ''
            ? objet.trim()
            : `Demande de contact de ${nomNettoye || 'un visiteur'}`;

    // 2. Validation des champs obligatoires côté serveur
    if (!nomNettoye || !emailNettoye || !messageNettoye) {
        return res.status(400).json({
            message: "Veuillez remplir tous les champs obligatoires (nom, e-mail et message)."
        });
    }

    // Vérification du format de l'adresse e-mail
    if (!EMAIL_REGEX.test(emailNettoye)) {
        return res.status(400).json({
            message: "Le format de l'adresse e-mail est invalide."
        });
    }

    // Vérification des longueurs pour respecter la structure SQL (varchar 100 / 255)
    if (nomNettoye.length > 100 || emailNettoye.length > 255 || objetNettoye.length > 255) {
        return res.status(400).json({
            message: "Un ou plusieurs champs dépassent la longueur maximale autorisée."
        });
    }

    // Validation optionnelle de id_artisan (NULL si c'est un contact général au site)
    let artisanId = null;
    if (id_artisan !== undefined && id_artisan !== null && id_artisan !== '') {
        const parsedId = Number(id_artisan);
        if (!Number.isInteger(parsedId) || parsedId <= 0) {
            return res.status(400).json({ message: "Identifiant d'artisan invalide." });
        }
        artisanId = parsedId;
    }

    try {
        // 3. Enregistrement du message dans la table MySQL `message`
        // Requête préparée avec "?" pour empêcher toute injection SQL
        const sql = `
            INSERT INTO message (nom_expediteur, email_expediteur, objet, contenu, id_artisan)
            VALUES (?, ?, ?, ?, ?)
        `;

        // Utilisation de db.promise() (fourni nativement par mysql2) pour utiliser async/await
        const [result] = await db.promise().query(sql, [
            nomNettoye,
            emailNettoye,
            objetNettoye,
            messageNettoye,
            artisanId
        ]);

        // 4. Réponse HTTP 201 immédiate dès que le message est sauvegardé en base MySQL
        res.status(201).json({
            message: "Votre message a bien été enregistré et envoyé !",
            id_message: result.insertId
        });

        // 5. Envoi de la notification e-mail en arrière-plan (non bloquant pour l'utilisateur)
        // Avec timeouts courts (5 s) pour éviter qu'un port SMTP bloqué en production ne laisse la connexion ouverte
        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
            try {
                const transporter = nodemailer.createTransport({
                    host: 'smtp.gmail.com',
                    port: 587, // Port STARTTLS recommandé pour Gmail
                    secure: false, // Obligatoirement false pour le port 587 (STARTTLS)
                    connectionTimeout: 5000,
                    greetingTimeout: 5000,
                    socketTimeout: 5000,
                    auth: {
                        user: process.env.EMAIL_USER,
                        pass: process.env.EMAIL_PASS
                    },
                    tls: {
                        rejectUnauthorized: false
                    }
                });

                const mailOptions = {
                    from: `"Trouve Ton Artisan" <${process.env.EMAIL_USER}>`,
                    replyTo: emailNettoye,
                    to: process.env.EMAIL_USER,
                    subject: `[Trouve Ton Artisan] ${objetNettoye}`,
                    text: `Vous avez reçu un nouveau message depuis le site.\n\nNom : ${nomNettoye}\nEmail : ${emailNettoye}\nObjet : ${objetNettoye}\n\nMessage :\n${messageNettoye}`
                };

                transporter.sendMail(mailOptions).catch((mailError) => {
                    console.warn("⚠️ Message sauvegardé en BDD, mais erreur d'envoi e-mail :", mailError.message);
                });
            } catch (mailError) {
                console.warn("⚠️ Erreur d'initialisation Nodemailer :", mailError.message);
            }
        }
    } catch (error) {
        console.error("❌ Erreur lors de l'enregistrement du message :", error);
        return res.status(500).json({ message: "Erreur serveur lors de l'enregistrement du message." });
    }
};

// ==========================================
// CONTRÔLEURS ADMIN (Gestion des messages)
// ==========================================

// 1. [ADMIN] Lister tous les messages reçus (du plus récent au plus ancien)
exports.getAllMessages = async (req, res) => {
    // LEFT JOIN : conserve les messages généraux dont id_artisan est NULL
    const sql = `
        SELECT 
            m.id_message AS id,
            m.nom_expediteur AS nom,
            m.email_expediteur AS email,
            m.objet,
            m.contenu,
            m.date_envoi,
            m.est_lu,
            m.id_artisan,
            a.nom_artisan AS nom_artisan
        FROM message m
        LEFT JOIN artisan a ON m.id_artisan = a.id_artisan
        ORDER BY m.date_envoi DESC
    `;

    try {
        const [rows] = await db.promise().query(sql);
        return res.status(200).json(rows);
    } catch (error) {
        console.error("❌ Erreur lors de la récupération des messages :", error);
        return res.status(500).json({ message: "Erreur serveur lors de la récupération des messages." });
    }
};

// 2. [ADMIN] Marquer un message comme lu ou non lu (PATCH /api/contact/:id/lu)
exports.toggleMessageLu = async (req, res) => {
    const messageId = Number(req.params.id);
    if (!Number.isInteger(messageId) || messageId <= 0) {
        return res.status(400).json({ message: "Identifiant de message invalide." });
    }

    try {
        // Si le front envoie explicitement est_lu (0/1 ou true/false), on l'applique ; sinon on inverse la valeur actuelle
        const aUneValeurExplicite = req.body && req.body.est_lu !== undefined;
        let sql;
        let params;

        if (aUneValeurExplicite) {
            const nouvelEtat = (req.body.est_lu === true || req.body.est_lu === 1 || req.body.est_lu === '1') ? 1 : 0;
            sql = 'UPDATE message SET est_lu = ? WHERE id_message = ?';
            params = [nouvelEtat, messageId];
        } else {
            sql = 'UPDATE message SET est_lu = CASE WHEN est_lu = 1 THEN 0 ELSE 1 END WHERE id_message = ?';
            params = [messageId];
        }

        const [result] = await db.promise().query(sql, params);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Message non trouvé." });
        }

        // On relit le nouvel état enregistré pour le renvoyer au front-end
        const [updated] = await db.promise().query(
            'SELECT id_message AS id, est_lu FROM message WHERE id_message = ?',
            [messageId]
        );

        return res.status(200).json({
            message: "Statut de lecture mis à jour.",
            id: updated[0].id,
            est_lu: updated[0].est_lu
        });
    } catch (error) {
        console.error("❌ Erreur lors de la mise à jour du message :", error);
        return res.status(500).json({ message: "Erreur serveur lors de la mise à jour du message." });
    }
};

// 3. [ADMIN] Supprimer un message (DELETE /api/contact/:id)
exports.deleteMessage = async (req, res) => {
    const messageId = Number(req.params.id);
    if (!Number.isInteger(messageId) || messageId <= 0) {
        return res.status(400).json({ message: "Identifiant de message invalide." });
    }

    try {
        const [result] = await db.promise().query(
            'DELETE FROM message WHERE id_message = ?',
            [messageId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Message non trouvé." });
        }

        return res.status(200).json({
            message: "Message supprimé avec succès.",
            id: messageId
        });
    } catch (error) {
        console.error("❌ Erreur lors de la suppression du message :", error);
        return res.status(500).json({ message: "Erreur serveur lors de la suppression du message." });
    }
};