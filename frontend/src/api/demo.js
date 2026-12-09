const pic = (n) => `https://i.pravatar.cc/100?img=${n}`;

export const DEMO = {
  groups: [
    { id: 1, name: "Dog Lovers", avatar: pic(47) },
    { id: 2, name: "GamerZzZz", avatar: pic(12) },
    { id: 3, name: "Travel Girls.", avatar: pic(44) },
    { id: 4, name: "cat memez", avatar: pic(25) },
  ],
  events: [
    { id: 1, title: "Garden BBQ", date: "2029-06-16", place: "Tom’s Garden", kind: "food" },
    { id: 2, title: "City Council Vote", date: "2029-06-16", place: "Town Hall", kind: "vote" },
    { id: 3, title: "Post-punk Festival", date: "2029-06-16", place: "Tom’s Garden", kind: "music" },
    { id: 4, title: "Maybe Boring Stand-up", date: "2029-06-16", place: "Tom’s Garden", kind: "food" },
    { id: 5, title: "Yeboncé Tour 2023", date: "2029-06-16", place: "Tom’s Garden", kind: "tour" },
  ],
  birthdays: [
    { id: 1, name: "Bob Hammond", avatar: pic(12), date: "2026-08-20", age: 28 },
    { id: 2, name: "Haarper Mitchell", avatar: pic(47), date: "2026-08-20", age: 21 },
    { id: 3, name: "Mason Cooper", avatar: pic(33), date: "2026-08-22", age: 30 },
    { id: 4, name: "Isabel Hughes", avatar: pic(44), date: "2026-09-01", age: 18 },
  ],
  chats: {
    community: [
      { id: 1, name: "Dog Lovers", avatar: pic(47) },
      { id: 2, name: "Copenhagen friends", avatar: pic(12) },
      { id: 3, name: "Y2K Car owners", avatar: pic(33) },
    ],
    groups: [
      { id: 4, name: "Grill party org", avatar: pic(44) },
      { id: 5, name: "Sneaker freaks", avatar: pic(25) },
      { id: 6, name: "Music in the city", avatar: pic(49) },
      { id: 7, name: "School org", avatar: pic(15) },
    ],
    online: [
      { id: 8, name: "Mark Larsen", avatar: pic(12) },
      { id: 9, name: "Ethan Reynolds", avatar: pic(33) },
      { id: 10, name: "Ava Thompson", avatar: pic(47) },
      { id: 11, name: "Haarper Mitchell", avatar: pic(44) },
      { id: 12, name: "Pablo Morandi", avatar: pic(15) },
      { id: 13, name: "Isabel Hughes", avatar: pic(49) },
    ],
  },
};