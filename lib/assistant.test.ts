import assert from "node:assert/strict";
import { test } from "node:test";
import { answer, openingQuestions, type Reply, type Trip } from "@/lib/assistant";
import { tours } from "@/lib/tours";

const say = (text: string, trip: Trip = {}, page?: string) => answer(text, trip, page);
/** Plays a whole conversation and returns the last reply. */
const chat = (...lines: string[]) =>
  lines.reduce<Reply | null>((last, line) => say(line, last?.trip ?? {}), null)!;
const everything = (reply: Reply) => [reply.text, ...(reply.list ?? []), reply.whatsapp ?? ""].join("\n");

test("a place lists its tours, in English and Roman Urdu, with small typos", () => {
  for (const line of ["hunza", "Tell me about Hunza tours", "hunza jana hai", "hunzaa trip", "ہنزہ"]) {
    const reply = say(line);
    assert.ok(reply.understood, line);
    assert.deepEqual(
      [...reply.tours].sort(),
      ["hunza-naltar-china-border-5-days-besham", "hunza-naltar-china-border-5-days-naran", "hunza-skardu-deosai-8-days"],
      line,
    );
  }
});

test("prices are the site's own", () => {
  const reply = say("How much is Kumrat?");
  assert.match(reply.text, /22,000/);
  assert.match(reply.text, /55,000/);
  assert.deepEqual(reply.tours, ["kumrat-4-days"]);
  assert.match(say("kumrat kitne ka hai").text, /22,000/);
});

test("a head count multiplies the per-person price", () => {
  assert.match(say("price of Swat for 4 people").text, /72,000/);
  assert.match(say("swat 4 log kitna kharcha").text, /72,000/);
});

test("follow-up questions stay on the same tour", () => {
  const reply = chat("Kumrat", "what is included?");
  assert.deepEqual(reply.tours, ["kumrat-4-days"]);
  assert.ok(reply.list!.some((item) => /tent/i.test(item)));
  assert.match(chat("Kumrat", "how much?").text, /22,000/);
});

test("on a tour page, questions are about that tour", () => {
  const reply = say("Where is the pickup?", {}, "fairy-meadows-5-days");
  assert.ok(reply.list!.some((item) => /Thokar Niaz Baig/.test(item)));
});

test("filters by days, budget and company together", () => {
  const reply = say("family trip for 3 days under 20k");
  assert.ok(reply.tours.length > 0);
  for (const slug of reply.tours) {
    const tour = tours.find((item) => item.slug === slug)!;
    assert.match(tour.duration, /^[23] Days/);
    assert.ok(Number(tour.pricePerHead.replace(/\D/g, "")) <= 20000);
  }
});

test("says so when nothing fits, and shows the nearest instead", () => {
  const reply = say("Hunza under 15000");
  assert.match(reply.text, /no .*fits|nothing/i);
  assert.ok(reply.tours.length > 0);
});

test("the trip finder asks one thing at a time and ends with tours", () => {
  const first = say("Help me choose a trip");
  assert.equal(first.tours.length, 0);
  assert.ok(first.ask.length >= 3);
  const reply = chat("Help me choose a trip", "4 to 5 days", "Family", "Up to Rs. 30,000");
  assert.ok(reply.tours.length > 0);
  assert.ok(!reply.tours.includes("fairy-meadows-5-days"), "no hard trek for a family");
});

test("every suggested question is one the assistant can answer", () => {
  const seen = new Set<string>();
  const queue: { line: string; trip: Trip }[] = [
    ...["/", "/tours", "/tours/kumrat-4-days", "/contact"].flatMap((path) => openingQuestions(path)),
    "hunza", "skardu", "assalam o alaikum", "sab se sasta tour", "mujhe trip plan karni hai", "refund?", "kumrat ka khana",
  ].map((line) => ({ line, trip: {} }));
  while (queue.length && seen.size < 400) {
    const { line, trip } = queue.shift()!;
    const key = `${line}|${trip.tour ?? ""}|${trip.asking ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const reply = say(line, trip);
    assert.ok(reply.understood, `not understood: ${key}`);
    queue.push(...reply.ask.map((next) => ({ line: next, trip: reply.trip })));
  }
  assert.ok(seen.size > 30);
});

test("replies in the language it was asked in", () => {
  assert.match(say("kashmir ka pickup kahan se hai").text, /hai|hain|se/);
  assert.equal(say("kashmir ka pickup kahan se hai").trip.lang, "ur");
  assert.equal(say("where is the pickup for kashmir").trip.lang, "en");
  assert.equal(chat("hunza jana hai", "5 days").trip.lang, "ur");
});

test("never sends people to another operator's number or name", () => {
  const questions = ["price", "book", "contact", "pickup", "included", "when does it leave", "day by day plan", "office address", "refund", "deposit"];
  for (const tour of tours)
    for (const question of questions)
      assert.doesNotMatch(everything(say(question, {}, tour.slug)), /0318|Saif Ullah|Adventure Explorers/i, `${tour.slug} ${question}`);
});

test("does not guess: live facts, unknown places and odd questions go to the team", () => {
  assert.match(say("Are seats available this Friday for Hunza?").text, /WhatsApp/);
  assert.match(say("weather in skardu tomorrow").text, /live|abhi/i);
  assert.match(say("do you have Dubai packages").text, /not|don't/i);
  assert.equal(say("is there wifi in the hunza hotel").understood, false);
  assert.equal(say("who won the cricket match").understood, false);
  assert.ok(say("who won the cricket match").whatsapp);
});

test("common questions", () => {
  assert.deepEqual(say("cheapest tour").tours[0], "shogran-siri-paye-khanpur");
  assert.match(everything(say("Do I need CNIC?")), /CNIC/);
  assert.match(everything(say("How do I pay?")), /50%/);
  assert.match(say("are you a real person").text, /automated|assistant/i);
  assert.match(say("reviews kaise hain").text, /5\.0/);
  assert.ok(say("I want to book Skardu").whatsapp);
  assert.equal(say("compare swat and naran").tours.length, 2);
  assert.ok(say("do you go to kashmir").tours.length === 2, "'do' is not the number two");
});

test("prices for several tours at once, with group totals", () => {
  const reply = chat("mujhe hunza jana hai family ke sath", "5 din", "kitna kharcha 6 log");
  assert.equal(reply.tours.length, 2);
  assert.ok(reply.list!.every((item) => /1,80,000|180,000/.test(item)));
  assert.match(everything(say("deluxe price of skardu")), /55,000/);
});

test("a choice between two places is a comparison", () => {
  assert.equal(say("hunza or kashmir").tours.length, 2);
  assert.match(say("hunza or kashmir").list![1], /Neelum|Kashmir/);
});

test("the named place comes first, and earlier filters are kept", () => {
  assert.equal(say("Naran").tours[0], "naran-valley-saif-malook");
  const reply = chat("Kashmir tours", "3 days", "what is included?");
  assert.ok(reply.list!.some((item) => /3 breakfasts/.test(item)));
});

test("an off-topic question does not repeat the last tours", () => {
  assert.deepEqual(chat("hunza", "who won the cricket match").tours, []);
});

test("coaster hire: four questions, then a WhatsApp request with every detail", () => {
  const first = say("Hire a coaster");
  assert.match(first.text, /from/i);
  const reply = chat("Hire a coaster", "Lahore", "Hunza", "10 January, 5 days", "22 people");
  assert.match(reply.whatsapp!, /coaster/i);
  for (const detail of ["Lahore", "Hunza", "10 January, 5 days", "22"]) assert.ok(reply.whatsapp!.includes(detail), detail);
  assert.match(reply.text, /team/i);
  assert.equal(reply.trip.asking, undefined);
});

test("coaster hire skips what was already said, in Roman Urdu too", () => {
  const reply = say("mujhe lahore se skardu coaster chahiye 20 log");
  assert.match(reply.text, /date|tareekh|din/i);
  const done = answer("agle hafte", reply.trip);
  for (const detail of ["Lahore", "Skardu", "agle hafte", "20"]) assert.ok(done.whatsapp!.includes(detail), detail);
  assert.match(say("I need a grand cabin from Islamabad to Swat").trip.hire!.vehicle!, /Grand Cabin/);
});

test("coaster hire never quotes a fare, and other questions or a stop end it", () => {
  assert.doesNotMatch(everything(say("coaster rent per day kitna hai")), /Rs\.?\s?\d/);
  assert.ok(say("coaster rate").understood);
  assert.match(chat("Hire a coaster", "how much is Kumrat?").text, /22,000/);
  assert.equal(chat("Hire a coaster", "stop").trip.hire, undefined);
  assert.equal(chat("Hire a coaster", "Lahore", "Hunza", "next week", "many of us").trip.asking, "heads", "asks again without a number");
});

test("asking what transport a tour uses is not a hire request", () => {
  assert.equal(say("is the coaster AC in the kumrat tour").trip.hire, undefined);
});

test("coaster hire still asks for the date when only the length was given", () => {
  assert.equal(say("coaster chahiye lahore se hunza 5 din 20 log").trip.asking, "dates");
});
