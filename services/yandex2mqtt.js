/** Returns the env value or throws if the variable is not set. */
const requireEnv = (name) => {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Required environment variable ${name} is not set`);
    }
    // console.log(name, ' = ', value);
    return value;
};

module.exports = {
    mqtt: {
        host: requireEnv('SS_MQ_HOST'),
        port: parseInt(requireEnv('SS_MQ_PORT')),
        user: requireEnv('SS_MQ_USER'),
        password: requireEnv('SS_MQ_PASS'),
    },

    http: {
        port: 4001,
    },

    clients: [
        {
            id: '1',
            name: 'Yandex',
            clientId: requireEnv('SS_CLIENT_ID'),
            clientSecret: requireEnv('SS_CLIENT_SECRET'),
            isTrusted: false,
        },
    ],

    users: [
        {
            id: '1',
            username: requireEnv('SS_LOCAL_USER'),
            password: requireEnv('SS_LOCAL_PASS'),
            name: 'Administrator',
        },
    ],

    alice: {
        // Разрешённые skill_id, пусто - любые
        skillIds: ['015c5c67-b09a-492c-9c87-c6fc8c5ed486'],
        // Ответы Алисы
        replySent: 'Отправила.',
        replySending: 'Отправляю.',      // Telegram не ответил за sendWaitMs
        replyFailed: 'Не получилось отправить сообщение.',
        replyAsk: 'Что передать?',       // навык запущен без фразы
        replyLogin: 'Чтобы отправлять сообщения, войдите в аккаунт: откройте навык в приложении Яндекс.',
        sendWaitMs: 2000,
        // Обработка фразы перед отправкой, пустая строка - не отправлять
        transform: text => text.replace(/^(передай|напиши|скажи)\s+/i, ''),
        devices: {
            '438D92AA45A364866D923891841356C096251B266EB820F3AF0A3180F59BBB63': 'Кухня',
            'EAA551CF708DE63DCAFAFBA13DBE3F438F59CCC844379C9E4405635A3A5D781B': 'Кабинет',
            '0B4058DDB3F6E691075AC4126D91918BF0235CC358D42E6C93A6A8FAD9216135': 'Спальня',
        }
    },

    telegram: {
        // Токен бота от @BotFather (лучше из переменной окружения)
        token: requireEnv('Y2M_TG_TOKEN'),
        // apiUrl: 'https://api.telegram.org', // свой Bot API сервер, опционально
        targets: [
            {
                chatId: requireEnv('Y2M_TG_CHAT_ID'), // id чата / группы / канала (бот должен там быть)
                template: '%d: 🎙 %s', // шаблон сообщения, %s - текст фразы; по умолчанию '%s'
                // threadId: 42,          // тема (topic) в группе, опционально
                // silent: true,          // без звука, опционально
                // users: ['1'],          // id пользователей моста, по умолчанию - все
            },
        ],
    },

    openclaw: {
        targets: [{
            url: 'https://kopf.openclaw.h.pws/inject/agent',
            token: requireEnv('Y2M_OPENCLAW_TOKEN'),
            tlsVerify: false,
            agentId: 'kopf',
            sessionKey: 'agent:kopf:telegram:group:' + requireEnv('Y2M_TG_CHAT_ID'),
            channel: 'telegram',
            to: requireEnv('Y2M_TG_CHAT_ID'),
            template: 'Сообщение от колонки %d: %s',
        }],
    },

    devices: [
        // Please configure with '--devices ./data/devices.js', see 'config.devices.orig.js'
    ],

    notification: [
        {
            skill_id: requireEnv('SS_NOTF_SKILL_ID'),
            oauth_token: requireEnv('SS_NOTF_OAUTH_TOKEN'),
            user_id: '1'
        },
    ]
};
