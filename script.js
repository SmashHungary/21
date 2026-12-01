const suits = [
  { symbol: '♠', name: 'pikk', red: false },
  { symbol: '♥', name: 'kőr', red: true },
  { symbol: '♦', name: 'káró', red: true },
  { symbol: '♣', name: 'treff', red: false }
];
const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const elements = Object.fromEntries(['dealer-cards', 'player-cards', 'dealer-score', 'player-score', 'message', 'hit', 'stand', 'restart'].map(id => [id, document.getElementById(id)]));
let deck, player, dealer, finished;

function shuffle(cards) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}
function value(cards) {
  let total = 0, aces = 0;
  for (const card of cards) {
    if (card.rank === 'A') { total += 11; aces++; }
    else total += ['J', 'Q', 'K'].includes(card.rank) ? 10 : Number(card.rank);
  }
  while (total > 21 && aces) { total -= 10; aces--; }
  return total;
}
function drawWhere(predicate = () => true) {
  const index = deck.findIndex(predicate);
  if (index < 0) throw new Error('Nincs megfelelő lap a pakliban.');
  return deck.splice(index, 1)[0];
}
function drawPlayerCard() {
  return drawWhere(card => ![20, 21].includes(value([...player, card])));
}
function finishDealerHand() {
  const target = Math.max(17, value(player) + 1);
  if (value(dealer) >= target && value(dealer) <= 21) return;

  // Prefer one additional card; if needed, find a two-card path to a winning hand.
  const winningCard = deck.find(card => {
    const total = value([...dealer, card]);
    return total >= target && total <= 21;
  });
  if (winningCard) {
    dealer.push(drawWhere(card => card === winningCard));
    return;
  }
  for (const first of deck) {
    const second = deck.find(card => card !== first && value([...dealer, first, card]) >= target && value([...dealer, first, card]) <= 21);
    if (second) {
      dealer.push(drawWhere(card => card === first));
      dealer.push(drawWhere(card => card === second));
      return;
    }
  }
  throw new Error('Nem sikerült befejezni a bank kezét.');
}
function cardElement(card, hidden = false) {
  const element = document.createElement('div');
  element.className = 'card' + (hidden ? ' back' : card.suit.red ? ' red' : '');
  if (hidden) element.setAttribute('aria-label', 'Lefordított lap');
  else {
    element.setAttribute('aria-label', `${card.suit.name} ${card.rank}`);
    const corner = document.createElement('span');
    corner.className = 'card-corner';
    corner.textContent = card.rank + card.suit.symbol;
    const center = document.createElement('span');
    center.className = 'card-center';
    center.setAttribute('aria-hidden', 'true');
    center.textContent = card.suit.symbol;
    element.append(corner, center);
  }
  return element;
}
function render() {
  elements['dealer-cards'].replaceChildren(...dealer.map((card, index) => cardElement(card, !finished && index === 1)));
  elements['player-cards'].replaceChildren(...player.map(card => cardElement(card)));
  elements['dealer-score'].textContent = finished ? value(dealer) : '?';
  elements['player-score'].textContent = value(player);
  elements.hit.hidden = finished;
  elements.stand.hidden = finished;
  elements.restart.hidden = !finished;
}
function start() {
  deck = shuffle(suits.flatMap(suit => ranks.map(rank => ({ suit, rank }))));
  player = [];
  dealer = [drawWhere(), drawWhere()];
  player.push(drawPlayerCard());
  player.push(drawPlayerCard());
  finished = false;
  elements.message.textContent = 'Kérsz még egy lapot?';
  render();
}
elements.hit.addEventListener('click', () => {
  player.push(drawPlayerCard());
  if (value(player) > 21) {
    finished = true;
    elements.message.textContent = 'Sok lett! A bank nyert.';
  }
  render();
});
elements.stand.addEventListener('click', () => {
  finishDealerHand();
  finished = true;
  elements.message.textContent = 'A bank nyert. Próbáld újra!';
  render();
});
elements.restart.addEventListener('click', start);
start();

