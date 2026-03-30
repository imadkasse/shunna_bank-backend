export async function hashCardNum(cardNum: string): Promise<string> {
  // hash the card number using bcrypt
  // return the hashed card number
  return 'hashed_card_num';
}
// when typeing the card number
export async function compareCard(cardHashNum: string) {
  const cardNum = await dehashCardNum(cardHashNum);
  // compare the card number with the input card number
}

export async function generateCardNum(): Promise<string> {
  const cardNum = '1234-5678-9012-3456'; // generate a random card number
  const hashedCardNum = await hashCardNum(cardNum);
  return hashedCardNum;
}

export async function dehashCardNum(cardHashNum: string): Promise<string> {
  // dehash the card number using bcrypt
  // return the dehashed card number
  return 'dehashed_card_num';
}
