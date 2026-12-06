/**
 * Carousel stories for BasketOS (the 11th app, 6 Dec 2026): one neighbourhood shop's own home-ordering app.
 * Same five styles as the other ten. Money figures are labelled as examples on the slides.
 */
import type { IndustryStories } from "./types";

export const BASKET: IndustryStories = {
  industry: "retail",
  people: {
    a: { name: "Venkatesh", skin: "#B07A4A", hair: "short", hairColor: "#1B1B1B", shirt: "#4D7C0F", pants: "#2E3A59", extra: "mustache" },
    b: { name: "Priya", skin: "#E0AC69", hair: "long", hairColor: "#1B1B1B", shirt: "#7B61FF", pants: "#2E3A59", extra: "bindi" },
    c: { name: "Raju", skin: "#8D5524", hair: "cap", hairColor: "#141414", shirt: "#F2A541", pants: "#1C1C1C" },
  },
  carousels: [
    {
      id: "basket-comic",
      style: "comic",
      title: "The WhatsApp order nobody saw",
      angle: "A customer's order is buried in the shop's WhatsApp during the evening rush; the order board makes sure it's seen.",
      cta: "Never miss a home order",
      caption:
        "6 PM. Counter full. Phone buzzing. Somewhere in there is Priya's order. 📱😬\n\nSwipe to see what happens 👉\n\n#kirana #kiranastore #localshop #grocerydelivery #smallbusinessindia",
      slides: [
        { kicker: "Friday, 6 PM", title: "Priya sends her week's list to the shop", cast: [{ who: "b", mood: "happy", pose: "phone" }], props: ["basket"], sfx: "SENT!" },
        { kicker: "At the shop", title: "Counter full. Phone buzzing. 40 unread chats.", cast: [{ who: "a", mood: "stressed", pose: "headhold" }], props: ["phone"], sfx: "BZZ BZZ!" },
        { kicker: "8:30 PM", title: "The call every shop dreads", cast: [{ who: "b", mood: "angry", pose: "phone" }, { who: "a", mood: "shocked" }], say: "Where's my order?!", reply: "What order…?" },
        { title: "Now every home order lands on one board, with a ping", cast: [{ who: "a", mood: "happy", pose: "point" }], sfx: "NEW ORDER!", app: { rows: ["AP-1052 · Priya · 9 items", "Accept · mark out of stock", "Raju · out by 6:20"] } },
        { title: "Delivered by 7. Code at the door. Paid by UPI.", cast: [{ who: "c", mood: "happy", pose: "wave" }, { who: "b", mood: "happy", pose: "cheer" }], say: "Code 4821!", reply: "That was quick!" },
      ],
    },
    {
      id: "basket-chat",
      style: "chat",
      title: "POV: your phone is the order book",
      angle: "Orders as voice notes, add-ons and 'is it available?' messages, then the same order in the shop's own app.",
      cta: "Your shop's own app",
      caption: "POV: you run a kirana and your phone IS the order book. 🧾📱\n\nTag a shop owner who needs this 👇\n\n#kiranastore #shopowner #grocery #localbusiness",
      slides: [
        { kicker: "POV", title: "You run a kirana. Your phone is the order book.", chatWith: "Priya (Flat 3B)", chat: [{ me: false, text: "Anna 1 kg sugar, 2 milk, bread" }, { me: false, text: "also 5 kg atta" }, { me: false, text: "🎤 Voice note · 0:47" }, { me: false, text: "send by 6?" }], cast: [{ who: "a", mood: "stressed", pose: "phone" }] },
        { title: "Then the questions start", chatWith: "Priya (Flat 3B)", chat: [{ me: true, text: "Fortune oil finished madam" }, { me: false, text: "Then Gold Winner?" }, { me: true, text: "That's ₹56 more" }, { me: false, text: "Ok. Total?" }] },
        { title: "And at the door", chatWith: "Raju (delivery)", chat: [{ me: false, text: "Anna she gave ₹500, change?" }, { me: false, text: "Atta not in the bag?" }, { me: true, text: "😩" }] },
        { kicker: "NOW", title: "Customers order in your app: in stock, priced, totalled", app: { rows: ["Sugar 1 kg · ₹46", "Fortune oil · out of stock", "Total ₹523 · cash at door"], big: "₹523" } },
        { title: "What you stop doing", list: ["Reading voice notes", "Typing totals", "Calling about out-of-stock", "Packing from memory"] },
      ],
    },
    {
      id: "basket-doodle",
      style: "doodle",
      title: "What app commissions really cost your shop",
      angle: "The money math of selling through marketplace apps versus the shop's own app (example numbers).",
      cta: "Keep your customers, keep your margin",
      caption: "₹1.5 lakh of home orders a month. How much does your shop actually keep? 📒\n\nExample numbers. Do the math for your shop and save this 🔖\n\n#kirana #retailbusiness #smallbusinessindia #shopowner",
      slides: [
        { title: "₹1.5 lakh of home orders. You keep…?", text: "(Example numbers. Use your own.)", cast: [{ who: "a", mood: "think" }], props: ["basket"] },
        { title: "The commission math", list: ["+ ₹1,50,000 orders a month", "- 20% commission (example)", "= ₹30,000 gone, every month"] },
        { title: "And the bigger loss", list: ["- the customer belongs to the app", "- the app shows them other shops", "- you can't remind them to come back"] },
        { title: "Your own app, your own name", text: "Same orders. No commission. Your customers stay yours.", app: { rows: ["Annapoorna Provisions", "Open now · 7 AM–10 PM", "Free delivery above ₹499"] } },
        { title: "Your shop's app, plans from", stat: "₹700", cast: [{ who: "a", mood: "proud", pose: "cheer" }], say: "Per month!" },
      ],
    },
    {
      id: "basket-bold",
      style: "bold",
      title: "Your udhaar notebook is losing you money",
      angle: "Credit on paper gets forgotten; the credit book in the app shows who owes what, on every order.",
      cta: "Credit you can actually collect",
      caption: "Every kirana has one: the udhaar notebook. How much in it will you never collect? 📕\n\n#udhaar #khata #kiranastore #shopowner #smallbusiness",
      slides: [
        { kicker: "Hard truth", title: "Your udhaar notebook is losing you money", cast: [{ who: "a", mood: "sad" }], props: ["register"] },
        { kicker: "Example", title: "₹38,000 on credit. Nobody chasing it.", props: ["rupee"] },
        { title: "Paper book vs BasketOS", list: ["x pages nobody adds up", "x 'I paid you last week, na?'", "v credit added on every order", "v payments marked at the door", "v who owes what, in one tap"] },
        { kicker: "This month", title: "6 customers owe ₹14,200", app: { rows: ["Lakshmamma · ₹1,842", "Fathima · ₹2,010", "Record payment →"] } },
        { kicker: "Owner view", stat: "₹0", title: "credit forgotten", text: "Every rupee, with a date and an order." },
      ],
    },
    {
      id: "basket-day",
      style: "day",
      title: "A kirana's day, hour by hour",
      angle: "One day at a neighbourhood shop with home orders running on the app, from morning milk to the night's totals.",
      cta: "Run your shop, not your phone",
      caption: "A neighbourhood kirana's day, from 7 AM milk orders to 10 PM totals. 🛒⏰\n\nWhat's your busiest hour? 👇\n\n#kirana #dayinthelife #localshop #grocerydelivery",
      slides: [
        { title: "A kirana's day, hour by hour", cast: [{ who: "a", mood: "calm", pose: "wave" }], props: ["basket"] },
        { kicker: "7:00 AM", title: "Milk and bread orders, in before the shutter opens", cast: [{ who: "a", mood: "happy", pose: "phone" }], app: { rows: ["6 orders waiting", "Milk × 18 · Bread × 7", "Accept all →"] } },
        { kicker: "11:00 AM", title: "Lakshmamma's written list, priced in 2 minutes", cast: [{ who: "a", mood: "happy" }, { who: "b", mood: "happy" }], say: "Bill sent!", reply: "Same as always!" },
        { kicker: "5:00 PM", title: "Raju out with 6 orders, a code for each door", cast: [{ who: "c", mood: "happy", pose: "point" }], props: ["box"] },
        { kicker: "10:00 PM", title: "The day, in one look", cast: [{ who: "a", mood: "proud" }], app: { rows: ["Sales · ₹18,640", "Cash ₹7,200 · UPI ₹9,100", "Credit · ₹2,340"], big: "₹18.6k" } },
      ],
    },
  ],
};
