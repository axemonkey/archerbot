const { App } = require('@slack/bolt');
const phrasing = require('./data/phrasing');
const { responses } = require('./data/responses');

// change this to configVars if running locally
const ArcherBot = new App({
	token: process.env.SLACK_TOKEN,
	signingSecret: process.env.SLACK_SIGNING_SECRET,
	appToken: process.env.SLACK_APP_TOKEN,
	socketMode: true,
});

const PHRASING_TRIGGER_POINT_VAL = 10;
const dangerZonePattern =
	/((danger|peril|trouble|unsafe|deadly|precarious|risky)+.*(zone|area|place|location|spot|realm|territory|section)+|(zone|area|place|location|spot|realm|territory|section)+.*(danger|peril|trouble|unsafe|deadly|precarious|risky)+)/i;

const rules = [
	{ matches: (text) => /(rollcall|roll call)/i.test(text), category: 'random' },
	{ matches: (text) => phrasing.isPhrasing(text, PHRASING_TRIGGER_POINT_VAL), category: 'phrasing' },
	{ matches: (text) => dangerZonePattern.test(text), category: 'dangerZone' },
	{ matches: (text) => /rampage/i.test(text), category: 'rampage' },
	{ matches: (text) => /ocelot/i.test(text), category: 'ocelot' },
	{ matches: (text) => /(jazzhands|jazz hands|jazz)/i.test(text), category: 'jazzHands' },
	{ matches: (text) => /archer|sterling/i.test(text), category: 'random' },
];

const getResponse = (category) => {
	const quotes = responses[category];
	return quotes[Math.floor(Math.random() * quotes.length)];
};

const chance = (percent) => {
  return Math.ceil(Math.random() * 100) <= percent;
};

const getUserById = async (userId) => {
	const user = await ArcherBot.client.users.info({user: userId});
	return user;
};


ArcherBot.message(async ({ message, say }) => {
	const { text } = message;
	if (!text) return;

	const rule = rules.find(({ matches }) => matches(text));
	if (rule) {
		await say(getResponse(rule.category));
	}
});

ArcherBot.event('member_joined_channel', async ({ say }) => {
	if (chance(25)) {
		const archerResponse = getResponse('diatribeResponse');
		await say(archerResponse);
	}
	else if (chance(70)) {
		const archerResponse = getResponse('joinEvt');
		await say(archerResponse);
	}
});
ArcherBot.event('member_left_channel', async ({ event, say }) => {
	if (chance(65)) {
		const archerResponse = getResponse('leaveEvt');
		await say(archerResponse);
	}

	if (chance(25)) {
		const { user } = await getUserById(event.user);
		let name;
		if (user.profile && user.profile.first_name) {
			name = user.profile.first_name;
		} else {
			name = user.name;
		}
		if (name) {
			await say(`That is classic ${name}.`);
		}
	}
});





console.log('Starting ArcherBot...');
ArcherBot.start(3000);
