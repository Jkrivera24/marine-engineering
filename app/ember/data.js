// Original briefings inspired by the themes of well-known books.
// These are not excerpts, transcripts, or the authors' words.

export const HEALTH_NOTE =
  "General ideas only. Not medical advice, a diet, or a training plan.";

export const SCREEN_ORDER = [
  "worry",
  "subtle",
  "superlife",
  "thinking",
  "spark",
  "hownot",
  "daring",
  "why",
];

export const STYLE_ORDER = {
  male: ["subtle", "thinking", "why", "spark", "superlife", "worry", "hownot", "daring"],
  female: ["daring", "worry", "hownot", "spark", "superlife", "subtle", "thinking", "why"],
  open: SCREEN_ORDER,
};

export const INTERESTS = [
  { id: "mind", title: "A calmer mind", copy: "Worry, values, and what to ignore" },
  { id: "health", title: "A stronger body", copy: "Sleep, food, and movement" },
  { id: "focus", title: "Sharper decisions", copy: "Bias, attention, and first answers" },
  { id: "courage", title: "Braver conversations", copy: "Honesty, shame, and being seen" },
  { id: "purpose", title: "Work with a purpose", copy: "Why the job exists, and what to refuse" },
];

export const STYLE_COPY = {
  male: "Your queue leads with decisions, standards, and the next action.",
  female: "Your queue leads with courage, health, and how you relate to people.",
  open: "Your queue keeps the full shelf, with no style pushed to the front.",
};

export const BOOKS = [
  {
    id: "worry",
    title: "How to Stop Worrying and Start Living",
    poster: ["How to stop", "worrying and", "start living"],
    subtitle: "A calmer way through a loud mind",
    author: "Dale Carnegie",
    topics: ["mind"],
    health: false,
    ideas: [
      {
        id: "worry-1",
        title: "Day-tight compartments",
        body: "A worry gets heavier when yesterday, today, and next month are all open on the table. Close two of them. The past can be learned from later. The future gets an appointment, not a free run of your attention. What is left is small enough to do.",
        practice: "Fold a piece of paper in half. Left side: “Not now.” Right side: the one task actually in front of you. Work the right side for twenty minutes.",
        aim: {
          male: "Use this when a result you cannot change is leaking into the job you still can.",
          female: "Use this when a conversation that has not happened is spending the day you are in.",
          open: "Use this on the next hour, not on your whole life.",
        },
      },
      {
        id: "worry-2",
        title: "Most of the film never screens",
        body: "The mind plays a trailer of disaster and treats the feeling as proof. A lot of those trailers never become a day you have to live. The ones that do are often shorter and plainer than the edit you made at one in the morning.",
        practice: "Write three worries from the past month. Next to each, note whether it happened, and whether it was as bad as the trailer.",
        aim: {
          male: "Run this on a work fear before you build a whole plan around it.",
          female: "Run this on a relationship fear before you write the ending.",
          open: "Run this before you reorganize your life around a picture in your head.",
        },
      },
      {
        id: "worry-3",
        title: "Worry is not a plan",
        body: "Planning ends. It names a next action, a time, and a stop. Worry has no stop. It can run for an hour and leave you with the same fact you started with. If you cannot find the action, you are not planning.",
        practice: "For one live worry, write the next physical action and when you will do it. If there is no action, label it “no lever” and leave it until tomorrow.",
        aim: {
          male: "Treat a loop with no next action as an idling engine, and shut it off.",
          female: "If the only action is rehearsing what someone might say, it is not a plan.",
          open: "Stop when you have a next action. Continuing past that is the worry.",
        },
      },
      {
        id: "worry-4",
        title: "Cooperate with what is already true",
        body: "Some facts will not move because you tense at them. A posted result. A cancelled plan. Another person’s mood. Energy spent prosecuting a fixed fact is energy you cannot use on the part that still moves.",
        practice: "Finish two lines. “Already true:” and “Still mine to touch:”. Do one small thing on the second line only.",
        aim: {
          male: "Use this after a call or a decision that is already made.",
          female: "Use this when someone else’s feelings are real, and also not yours to manage.",
          open: "Use this whenever you notice you are arguing with a fact.",
        },
      },
      {
        id: "worry-5",
        title: "Give the mind a job",
        body: "Worry shrinks the world to one threat. A pair of hands on a real task widens it. You do not have to feel calm before you start. Starting is what changes the size of the loop. Ten focused minutes is a fair test.",
        practice: "When you catch a loop, do ten minutes of something that needs your hands. Then check whether the loop is the same size.",
        aim: {
          male: "Finish one physical task before you reopen the problem.",
          female: "Step toward one person or one chore that is real, instead of the scene in your head.",
          open: "Move your hands. Then reassess the worry.",
        },
      },
    ],
  },
  {
    id: "subtle",
    title: "The Subtle Art of Not Giving a F*ck",
    poster: ["The subtle art", "of not giving", "a f*ck"],
    subtitle: "Choose what deserves your care",
    author: "Mark Manson",
    topics: ["mind", "purpose"],
    health: false,
    ideas: [
      {
        id: "subtle-1",
        title: "Care is a budget",
        body: "You are always caring about something. The myth is that you can care about nothing. The practical art is a short list, and letting the rest be loud without you. A life that reacts to every slight has no attention left for a real standard.",
        practice: "Write two things you will let bother you this month. Write one thing you will stop performing concern about.",
        aim: {
          male: "Cut one status metric you check and do not respect.",
          female: "Cut one obligation you carry only so nobody is disappointed.",
          open: "Name the short list out loud. Leave the rest off it.",
        },
      },
      {
        id: "subtle-2",
        title: "A value has to survive a boring day",
        body: "A value is a way of acting you would keep if nobody clapped. Comfort, being right, and looking composed fail that test. They need an audience. Pick a value that still means something on an ordinary Tuesday, then make it visible in a small action.",
        practice: "Choose honesty, craft, health, or kindness. Do the boring version of it once before the day ends.",
        aim: {
          male: "Tie the value to a standard you can check, not a mood.",
          female: "Tie the value to how you treat someone when it is inconvenient.",
          open: "If it only shows up when you feel inspired, it is not a value yet.",
        },
      },
      {
        id: "subtle-3",
        title: "Better problems, not zero problems",
        body: "Nobody is offering a life with the trouble removed. They are offering a choice of trouble. Chasing “no problems” hands you vague, endless ones. Choosing a hard problem you respect is quieter, and more useful.",
        practice: "Name the problem you are avoiding. Ask what problem you would rather have once it is solved. If you like that second problem more, start.",
        aim: {
          male: "Pick the problem that makes you more capable, not more comfortable.",
          female: "Pick the problem that makes the relationship more honest, not smoother on the surface.",
          open: "Choose the trouble you are willing to carry on purpose.",
        },
      },
      {
        id: "subtle-4",
        title: "Fault and the next move",
        body: "Fault looks backward. Responsibility looks at the next available move. You can be holding something you did not start and still be the person who has to set a boundary, make a repair, or pick up a tool. Mixing the two keeps the courtroom open all night.",
        practice: "Split one frustration into “how it started” and “my next move.” Do only the second one today.",
        aim: {
          male: "Skip the argument about blame if it does not change your next action.",
          female: "You can name what someone else did and still choose your own next move.",
          open: "Ask what you can do from here, then stop rehearsing the origin story.",
        },
      },
      {
        id: "subtle-5",
        title: "Keep a little doubt in your pocket",
        body: "Certainty feels like strength. Often it is just speed. People who can say “I might be wrong” still have room to alter course. People who need to win the point will steer straight into it.",
        practice: "On one opinion you repeat, finish the sentence: “I would change my mind if I saw ___.”",
        aim: {
          male: "Use this before you dig in during a decision.",
          female: "Use this before you decide you already know what someone meant.",
          open: "Leave one door open in every strong opinion.",
        },
      },
    ],
  },
  {
    id: "superlife",
    title: "Superlife",
    poster: ["Superlife"],
    subtitle: "Daily habits for a body that lasts",
    author: "Darin Olien",
    topics: ["health"],
    health: true,
    ideas: [
      {
        id: "superlife-1",
        title: "Sleep is the maintenance window",
        body: "You cannot out-supplement a short night. Repair, mood, and appetite are all on that shift. Treat sleep as scheduled work, not as whatever is left after the day has taken its cut. A steady lights-down time beats a perfect routine you never start.",
        practice: "Pick a lights-down time and keep it three nights this week, even if the day was messy.",
        aim: {
          male: "Put the window on the plan the way you would schedule a meeting.",
          female: "Protect the window even if other people still want a piece of the evening.",
          open: "Same time, three nights. Do not renegotiate it at the pillow.",
        },
      },
      {
        id: "superlife-2",
        title: "The plate is a message",
        body: "Meals tell the body what to expect. A rushed, ultra-processed default says store and crave. Protein, plants, and water say something steadier. You do not need an identity as a perfect eater. You need a plate you can get on a normal day.",
        practice: "At the next meal, add one plant and keep a real protein on the plate.",
        aim: {
          male: "Build the default plate before you are hungry, not during the negotiation.",
          female: "Make the easy version of a good plate, including on days you are feeding other people.",
          open: "One plant, one protein, the next meal. Repeat that before you optimize.",
        },
      },
      {
        id: "superlife-3",
        title: "Move, then negotiate",
        body: "Waiting to feel ready is how days pass without movement. A short, honest bout changes mood and energy more reliably than a perfect session you keep postponing. Twenty minutes counts. So does fifteen.",
        practice: "Walk fifteen minutes today before you open the thing you have been orbiting.",
        aim: {
          male: "Do it before the inbox, the way you would do a scheduled set.",
          female: "Take the walk even if the day is already full of everyone else’s needs.",
          open: "Move first. Decide how the day feels after.",
        },
      },
      {
        id: "superlife-4",
        title: "Light is a clock",
        body: "Your brain believes the light more than it believes your intentions. Morning daylight sets the day. A bright night blurs it. You do not need a gadget. You need a few minutes outside near waking, and a dimmer evening.",
        practice: "Get outdoor light within an hour of waking, even if it is only a doorway for five minutes.",
        aim: {
          male: "Make morning light the first appointment, before the phone.",
          female: "Step outside before the household’s requests set your clock for you.",
          open: "Five minutes of real daylight, early. Dimmer screens tonight.",
        },
      },
      {
        id: "superlife-5",
        title: "Stress needs an exit",
        body: "A braced body does not unwind because you explained the stress to yourself. It unwinds when something physical discharges it: a longer exhale, a hard walk, water on your face, or a true sentence said to another person. Pick one exit and use it on purpose.",
        practice: "When your jaw is tight, breathe out longer than you breathe in, for one minute. Then do one physical reset.",
        aim: {
          male: "Discharge the stress before you try to think your way through it.",
          female: "Tell the true sentence to one safe person, or take the walk if no one is available.",
          open: "Body first. Story second.",
        },
      },
    ],
  },
  {
    id: "thinking",
    title: "Thinking, Fast and Slow",
    poster: ["Thinking,", "fast and slow"],
    subtitle: "How judgment actually works",
    author: "Daniel Kahneman",
    topics: ["focus"],
    health: false,
    ideas: [
      {
        id: "thinking-1",
        title: "The fast mind is already answering",
        body: "One part of you jumps: faces, tones, simple patterns, gut reads. Another part labors: comparisons, arithmetic, plans. The jumper is usually in charge and almost never announces itself. The laborer only clocks in when you force a question.",
        practice: "Write the gut answer first. Then list three facts that could make it wrong.",
        aim: {
          male: "Do this before you commit to a plan in a meeting.",
          female: "Do this before you decide you know what someone meant.",
          open: "Separate the first answer from the checked answer.",
        },
      },
      {
        id: "thinking-2",
        title: "The story is smooth because it is incomplete",
        body: "The mind builds a confident tale from whatever is in the room and ignores the missing file. A vivid example beats a dull base rate. Smoothness is not evidence. Ask what you have not seen before you trust the feeling that something is obvious.",
        practice: "For one strong opinion you formed today, write two facts you do not have yet.",
        aim: {
          male: "Use this when a single incident is about to set a rule.",
          female: "Use this when one conversation is about to become a verdict on a person.",
          open: "Name the missing facts before you lock the story.",
        },
      },
      {
        id: "thinking-3",
        title: "Losses shout louder than gains",
        body: "Losing a thing hurts more than gaining the same thing pleases. That tilt keeps people feeding bad plans and bad arguments, because stopping feels like a loss. Sometimes the loss already happened. Staying is just the next invoice.",
        practice: "Rewrite one stuck choice as “What would I give to be free of this?” instead of “What do I lose if I stop?”",
        aim: {
          male: "Apply this to a project you are keeping only because you started it.",
          female: "Apply this to a commitment you are keeping only because leaving would disappoint someone.",
          open: "If you would not start it today, ask why you are still paying for it.",
        },
      },
      {
        id: "thinking-4",
        title: "A sure voice is not a record",
        body: "Clarity and speed feel like competence. They often mean the fast mind was not interrupted. People who keep score of their predictions get less theatrical and more useful than people who only remember the hits.",
        practice: "Ask of one confident claim, including your own: “What would show this was wrong within a month?”",
        aim: {
          male: "Use this on experts, including yourself, before you bet time on a forecast.",
          female: "Use this when confidence in the room is crowding out a quieter fact.",
          open: "Certainty is a tone. Ask for the check.",
        },
      },
      {
        id: "thinking-5",
        title: "The first number grabs the wheel",
        body: "The first figure you hear pulls every later estimate toward it. A price, a salary, a deadline, a casual guess. It works even when the number was nonsense. You cannot un-hear it. You can name it, and write your own number before you answer.",
        practice: "Before you react to a first number, write your own estimate with the other number hidden.",
        aim: {
          male: "Do this before a negotiation or a timeline you are about to accept.",
          female: "Do this before you accept someone else’s estimate of what you should be able to do.",
          open: "Your number first. Their number second.",
        },
      },
    ],
  },
  {
    id: "spark",
    title: "Spark",
    poster: ["Spark"],
    subtitle: "Movement and the brain",
    author: "John J. Ratey",
    topics: ["health", "focus"],
    health: true,
    ideas: [
      {
        id: "spark-1",
        title: "Motion changes the weather inside",
        body: "Exercise is not only a project for the body you can see. A bout of movement shifts the chemistry attention and mood rely on. People wait to feel motivated and then move. A lot of the time the effect runs the other way. The mood follows the feet.",
        practice: "On a low day, move faster than a stroll for ten minutes before you judge the day.",
        aim: {
          male: "Use a short hard bout as a tool, not as a test of discipline.",
          female: "Use a short bout to change the weather, even if you do not want a workout identity.",
          open: "Ten minutes. Then reassess. Not the other way around.",
        },
      },
      {
        id: "spark-2",
        title: "Repetition is the teacher",
        body: "The brain wires what you repeat. One heroic session is a story. Three ordinary sessions are a pattern the body starts to expect. Short and often beats rare and dramatic, especially when life is already loud.",
        practice: "Put the same twenty-minute session on three days this week. Do not redesign it between now and then.",
        aim: {
          male: "Keep the session boring enough that you cannot fail to start it.",
          female: "Pick a session that fits the real week, including the days other people need you.",
          open: "Same session, three times. Consistency over novelty.",
        },
      },
      {
        id: "spark-3",
        title: "Hard and easy do different jobs",
        body: "Intervals and easy walks are not moral categories. Hard work sharpens alertness. Easy work restores it. A week made of only one of them is a blunt tool. Most people do not need a new plan. They need one of each.",
        practice: "This week, take one session where you can talk in sentences, and one where you can only manage a few words.",
        aim: {
          male: "Hit one genuinely hard session, and stop turning every session into a test.",
          female: "Keep one session easy on purpose. Effort is not the only thing that counts.",
          open: "One easy, one hard. Label them before you start so you do not mix them up.",
        },
      },
      {
        id: "spark-4",
        title: "The hours between workouts count",
        body: "A good session does not cancel a day of stillness. Attention frays when the body has not moved in hours. The person who stands for two minutes every hour is not the same instrument at four in the afternoon as the person who never stood up.",
        practice: "For one work block, stand and walk two minutes at the end of each hour.",
        aim: {
          male: "Set the reminder and treat it like a meeting you do not skip.",
          female: "Leave the chair even if the work in your head is mid-sentence.",
          open: "Two minutes an hour. A workout is not a pardon for the rest of the day.",
        },
      },
      {
        id: "spark-5",
        title: "Sleep is part of the session",
        body: "Movement writes a signal. Sleep files it. Hard training on a short night is a loan, and the interest shows up as irritability, sloppy form, or a flat mood. On those days the habit still matters. The peak does not.",
        practice: "If you slept poorly, keep today’s session easy instead of skipping the habit or forcing a peak.",
        aim: {
          male: "Protect the streak with an easy day, not with heroics on empty.",
          female: "An easy day is still keeping your word to yourself.",
          open: "Poor sleep means easy movement, not a cancelled identity.",
        },
      },
    ],
  },
  {
    id: "hownot",
    title: "How Not to Die",
    poster: ["How not", "to die"],
    subtitle: "Eat in a way you can repeat",
    author: "Michael Greger",
    topics: ["health"],
    health: true,
    ideas: [
      {
        id: "hownot-1",
        title: "Point the plate at plants",
        body: "Across a lot of nutrition research, one pattern is plain: more food that still looks like a plant, less food that only a factory could assemble. Beans, greens, fruit, whole grains, nuts. Not a cleanse. A direction you can steer on an ordinary week.",
        practice: "Make one meal today mostly plants, and keep a protein you already eat in the picture.",
        aim: {
          male: "Change the default meal you repeat, not the meal you would post.",
          female: "Make the plant-heavy version easy enough to cook when you are tired.",
          open: "One meal. Mostly plants. No new identity required.",
        },
      },
      {
        id: "hownot-2",
        title: "Drinks count when you are not looking",
        body: "A sweet drink can deliver a large share of the day’s load with none of the fullness of food. People forget the glass because it does not feel like a meal. Water, and tea or coffee if you already drink them, are quieter defaults. The swap is dull. That is why it survives.",
        practice: "Replace one sweet drink today with water. Decide it before you are standing in front of the machine.",
        aim: {
          male: "Make the swap a rule for the workday, not a debate each time.",
          female: "Count the drink you had while taking care of everything else. It still counts.",
          open: "One drink, swapped. Repeat tomorrow before you take on the whole diet.",
        },
      },
      {
        id: "hownot-3",
        title: "The repeatable plate wins",
        body: "A perfect diet you quit on day four loses to a decent plate you can get in a cafeteria, a late kitchen, or a work break. Design the version you can repeat when you are busy. Admiration is not a plan. Tuesday is the plan.",
        practice: "Write your default breakfast in one line. Eat that version four days this week.",
        aim: {
          male: "Lock the default so decision fatigue does not get a vote.",
          female: "Choose a breakfast that still works when the morning is not yours alone.",
          open: "One line. Four days. Then adjust, not before.",
        },
      },
      {
        id: "hownot-4",
        title: "The quiet basics do most of the work",
        body: "The gains people hope a breakthrough will deliver usually sit in a short list: do not smoke, move most days, sleep, and eat food that still looks like food. It is not dramatic, which is why it loses to a new rule. Drama is a weak health plan.",
        practice: "Of those four, pick the one you are neglecting and shrink it until it fits this week.",
        aim: {
          male: "Put the neglected basic on the schedule like any other job.",
          female: "Make the neglected basic small enough to keep while life is full.",
          open: "One basic, smaller, this week. Ignore the new trend.",
        },
      },
      {
        id: "hownot-5",
        title: "Keep one number you can see",
        body: "Weight, how you feel after lunch, how you sleep. Any one of them is feedback. None of them is a moral score. If you track nothing, the plate stays a feeling, and feelings are easy to edit. One mark is enough to learn from.",
        practice: "For three days, score afternoon energy from 1 to 5 and jot what you ate at midday.",
        aim: {
          male: "Track it like data. Do not turn a low score into a character verdict.",
          female: "Track it without using the number as a reason to be hard on yourself.",
          open: "Three days, one number, and no story about what kind of person you are.",
        },
      },
    ],
  },
  {
    id: "daring",
    title: "Daring Greatly",
    poster: ["Daring", "greatly"],
    subtitle: "Courage, shame, and being seen",
    author: "Brené Brown",
    topics: ["courage"],
    health: false,
    ideas: [
      {
        id: "daring-1",
        title: "Vulnerability is a chosen risk",
        body: "It is not dumping everything on a stranger, and it is not falling apart. It is letting something matter while you can still be refused: a plain sentence, a question, a piece of work you have stopped polishing into fog. Armor feels like safety. It also keeps the real thing out of the room.",
        practice: "Send one sentence you have been softening into vagueness. Use the plain version.",
        aim: {
          male: "Say the direct sentence without a joke in front of it.",
          female: "Say the direct sentence without an apology in front of it.",
          open: "One plain sentence, sent today.",
        },
      },
      {
        id: "daring-2",
        title: "Guilt can teach. Shame only hides.",
        body: "Guilt says you did something that missed your standard. Shame says you are the miss. The first can lead to a repair. The second leads to disappearing, performing, or attacking. When you hear the second voice, translate it back into an action.",
        practice: "Rewrite one self-attack as “I did ___” and name the repair that is still available.",
        aim: {
          male: "Keep the review on the action you can correct, not on your worth.",
          female: "Refuse the voice that turns a mistake into a verdict on who you are.",
          open: "Name the action. Name the repair. Leave your identity out of the sentence.",
        },
      },
      {
        id: "daring-3",
        title: "Armor often looks like being good",
        body: "Perfectionism, cynicism, and having the answer ready are frequently protection, not personality. They keep feedback from landing. The work gets cleaner when one piece of armor comes off, in one room, with one person. You do not have to drop all of it.",
        practice: "Ask someone “What is one thing I could do better here?” and do not explain yourself for a full minute.",
        aim: {
          male: "Let the note land before you defend the approach.",
          female: "Ask in a room where you usually take care of everyone else’s comfort.",
          open: "One question. One minute of silence. Then decide what to keep.",
        },
      },
      {
        id: "daring-4",
        title: "Someone has to go first",
        body: "A group gets braver when one person states a real uncertainty before the spin starts. You do not need a stage. You need one conversation where the unknown is said early. Waiting until you are sure keeps the room careful and the decision foggy.",
        practice: "In the next discussion, name one thing you do not know that affects the decision.",
        aim: {
          male: "Put the uncertainty on the table before you present the plan as finished.",
          female: "Say the unknown even if you are used to holding the room together.",
          open: "One unknown, said out loud, before the decision hardens.",
        },
      },
      {
        id: "daring-5",
        title: "You are not the last score",
        body: "If your worth rises and falls with the latest result, you will hide whenever the result might be ordinary. Separate the person from the score and you can look at the score honestly. Practice it on a small result, not only on a crisis.",
        practice: "After a result today, say: “That was a score. It is not a verdict.” Then write one improvement.",
        aim: {
          male: "Read the score like a debrief, not like a ranking of you.",
          female: "Do not let one response from one person become the whole score.",
          open: "Score in one column. You in another. Improve the score only.",
        },
      },
    ],
  },
  {
    id: "why",
    title: "Start With Why",
    poster: ["Start", "with why"],
    subtitle: "Purpose before the plan",
    author: "Simon Sinek",
    topics: ["purpose"],
    health: false,
    ideas: [
      {
        id: "why-1",
        title: "Say the reason before the steps",
        body: "A list of tasks without a reason gets compliance, at best. A clear reason lets people improvise when the plan meets weather, a broken tool, or a changed mind. Start with why the job exists. Then give the steps. If you cannot say the reason in one sentence, the steps are probably clutter.",
        practice: "Rewrite one request you will make today so the first sentence is the reason, not the chore.",
        aim: {
          male: "Open with the mission, then the order.",
          female: "Open with why it matters to the people involved, then what you need.",
          open: "Reason first. Request second.",
        },
      },
      {
        id: "why-2",
        title: "A method is not a purpose",
        body: "Schedules, tools, and slogans spread because they are easy to copy. They travel badly without the purpose that chose them. A team can be very busy and still drifting. If the why is fuzzy, a better system only makes the drift more efficient.",
        practice: "Write the purpose of one recurring meeting in a single sentence. If you cannot, it is a candidate to cut or fix.",
        aim: {
          male: "Cut or fix the routine that has steps and no aim.",
          female: "Ask whether the routine still serves the people it was for.",
          open: "One sentence of purpose, or the routine goes on the block.",
        },
      },
      {
        id: "why-3",
        title: "Pressure moves people once",
        body: "Fear, urgency, and a short reward can get a single action. A purpose people recognize gets action when you are not in the room. Look at the last time you tried to move someone, including yourself. The next ask can be rebuilt around the reason instead of the squeeze.",
        practice: "Label your last push as pressure or purpose. Rebuild the next ask so the reason is the first line.",
        aim: {
          male: "Drop the squeeze if the reason is strong enough to stand alone.",
          female: "Ask with the reason, without managing their feelings about the ask.",
          open: "If you removed the pressure, would the reason still move you?",
        },
      },
      {
        id: "why-4",
        title: "A real why says no",
        body: "If you never decline a decent opportunity, you do not have a purpose. You have a fear of being left out. A useful why turns some good ideas into nos so the right work gets a full share of attention. The no is how the yes stays true.",
        practice: "Delay or decline one request this week that is fine, and also not yours.",
        aim: {
          male: "Say no to a good-looking task that does not serve the aim.",
          female: "Say no to a request that is reasonable and still not yours to carry.",
          open: "One no, so the next yes means something.",
        },
      },
      {
        id: "why-5",
        title: "People believe the small rooms",
        body: "A purpose on a poster loses to a purpose visible in a small decision: how a mistake is treated, who gets the interesting work, what happens when nobody is watching. If the speech and the small rooms disagree, people believe the rooms.",
        practice: "Do one visible behavior today that matches the purpose you claim, in a room that will notice.",
        aim: {
          male: "Make the standard visible in a decision, not in a speech.",
          female: "Make the purpose visible in how you treat someone with less power in the room.",
          open: "One small proof today. Skip the announcement.",
        },
      },
    ],
  },
];

export function getBook(id) {
  return BOOKS.find((book) => book.id === id) || null;
}

export function findIdea(id) {
  for (const book of BOOKS) {
    const idea = book.ideas.find((item) => item.id === id);
    if (idea) return { book, idea };
  }
  return null;
}

export function orderedBooks(state) {
  const style = state.style && STYLE_ORDER[state.style] ? state.style : "open";
  const base = STYLE_ORDER[style];
  const selected = new Set(state.topics || []);
  const score = (book) => {
    if (!selected.size) return 0;
    return book.topics.filter((topic) => selected.has(topic)).length;
  };
  return [...BOOKS].sort((a, b) => {
    const diff = score(b) - score(a);
    if (diff) return diff;
    return base.indexOf(a.id) - base.indexOf(b.id);
  });
}

export function screenBooks() {
  return SCREEN_ORDER.map((id) => getBook(id));
}

export function dayNumber() {
  const now = new Date();
  const start = Date.UTC(now.getFullYear(), 0, 0);
  return Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - start) / 86400000);
}

export function featuredPair(state) {
  const ideas = orderedBooks(state).flatMap((book) => book.ideas.map((idea) => ({ book, idea })));
  const unheard = ideas.filter((pair) => !state.heard[pair.idea.id]);
  const pool = unheard.length ? unheard : ideas;
  return pool[dayNumber() % pool.length];
}

export function nextIdeas(state, count = 4) {
  const feature = featuredPair(state);
  const ideas = orderedBooks(state).flatMap((book) => book.ideas.map((idea) => ({ book, idea })));
  const start = ideas.findIndex((pair) => pair.idea.id === feature.idea.id);
  const list = [];
  for (let step = 1; list.length < count && step < ideas.length; step += 1) {
    list.push(ideas[(start + step) % ideas.length]);
  }
  return list;
}

export function chunkText(text) {
  const parts = String(text).match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g);
  return (parts || [text]).map((part) => part.trim()).filter(Boolean);
}

export function chunksFor(idea) {
  const chunks = [{ target: "title", text: `${idea.title}.` }];
  chunkText(idea.body).forEach((text) => chunks.push({ target: "body", text }));
  chunks.push({ target: "practice", text: `Try this. ${idea.practice}` });
  return chunks;
}

export function speakMinutes(book) {
  const words = book.ideas.reduce((sum, idea) => {
    const text = `${idea.title} ${idea.body} ${idea.practice}`;
    return sum + text.trim().split(/\s+/).length;
  }, 0);
  return Math.max(4, Math.round(words / 150));
}

export function excerpt(text, max = 118) {
  const clean = String(text).replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max).replace(/\s+\S*$/, "")}…`;
}
