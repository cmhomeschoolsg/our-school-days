"""Arithmetic Year 1, Term 1, Weeks 1-4: lessons in our own words, following the order and kinds of
activity in the Beauty & Truth Math AR.Y1 guide (bought by the family; its text is not copied here,
because this app is public). Practice problems marked 'Strayer-Upton' are from Strayer & Upton,
Practical Arithmetics, First Book (Yesterday's Classics reprint), quoted from the book."""
import json

def say(text=None, big=None, lines=None, pic=None):
    c = {'t': 'say'}
    if text: c['text'] = text
    if big: c['big'] = big
    if lines: c['lines'] = lines
    if pic: c['pic'] = pic
    return c
def do(text, lines=None, pic=None):
    c = {'t': 'do', 'text': text}
    if lines: c['lines'] = lines
    if pic: c['pic'] = pic
    return c
def move(text): return {'t': 'move', 'text': text}
def mum(text): return {'t': 'mum', 'text': text}
def think(q, a, pic=None, ch=None, hint=None, why=None, mx=10, mn=0, unit='', tap=False, eq=None, src=None):
    c = {'t': 'think', 'q': q, 'a': str(a)}
    for k, v in (('pic', pic), ('ch', ch), ('hint', hint), ('why', why), ('eq', eq), ('src', src)):
        if v: c[k] = v
    if not ch:
        c['max'] = mx
        if mn: c['min'] = mn
        if unit: c['unit'] = unit
    if tap: c['tap'] = True
    assert ch is None or str(a) in ch, (q, a, ch)
    assert ch or mn <= int(a) <= mx, (q, a)
    return c
def flash(pic, a, q=None, mx=10):
    c = {'t': 'flash', 'pic': pic, 'a': str(a), 'max': mx}
    if q: c['q'] = q
    return c
def write(n, how): return {'t': 'write', 'n': str(n), 'how': how}
def tapall(q, grid, target, cols=10): return {'t': 'tapall', 'q': q, 'grid': grid, 'target': target, 'cols': cols}
def order(q, items, shuffle, dots=False, done=None):
    assert sorted(shuffle) == list(range(len(items)))
    c = {'t': 'order', 'q': q, 'items': items, 'shuffle': shuffle}
    if dots: c['dots'] = True
    if done: c['done'] = done
    return c
def eq(q, parts, blanks, pic=None, hint=None, why=None):
    c = {'t': 'eq', 'q': q, 'parts': [str(x) for x in parts], 'blanks': blanks}
    if pic: c['pic'] = pic
    if hint: c['hint'] = hint
    if why: c['why'] = why
    # the equation must be true
    s = ' '.join(c['parts']).replace('−', '-').replace('=', '==')
    assert eval(s), s
    return c
def stop(): return {'t': 'stop'}
def end(text): return {'t': 'end', 'text': text}

def dots(n): return {'k': 'dots', 'n': n}
def coins(penny=0, nickel=0): return {'k': 'coins', 'penny': penny, 'nickel': nickel}
def sticks(*g): return {'k': 'sticks', 'g': list(g)}
def emo(*rows): return {'k': 'emoji', 'g': [list(r) for r in rows]}
def counters(n, red=0): return {'k': 'counters', 'n': n, 'red': red}
def cards(*v): return {'k': 'card', 'v': [str(x) for x in v]}
SU = 'Strayer-Upton, First Book, p. '

def chart(to=30): return [i for i in range(1, to + 1)]

W = []
# ---------------- WEEK 1 ----------------
W.append({'title': 'Numbers 1 to 3', 'overview': 'She meets counting as the answer to "How many?", writes 1, 2 and 3, learns that a penny is one cent, and starts using the number chart. Short, happy lessons: stop at the "good place to stop" card if she tires.',
 'materials': ['3 small toys she chooses', 'popsicle sticks (or pencils, chopsticks)', '6 books', '3 sticky notes', '10 one-cent coins or buttons to stand for pennies', 'her maths notebook with squared paper'],
 'prep': 'Set aside one page of her notebook as her special number-writing page. She will add each new number to it.',
 'mental': [['How many noses and ears do you have altogether?', '3'], ['Count back from 3', '3, 2, 1'], ['1 and 2 make?', '3']],
 'days': [
  {'title': 'How many?', 'aim': 'Counting tells us how many; writing 1', 'cards': [
    say('This year we are going to explore numbers. Suppose you have some sweets and your friend has some too. How could you find out who has more?'),
    mum('Let her answer in her own words. Counting, or putting them side by side, are both good answers.'),
    say('Numbers tell us exactly how many things there are. Let us count some things on your face.'),
    think('How many noses do you have?', 1, pic=emo(['👃', 1]), mx=5),
    think('How many ears do you have?', 2, pic=emo(['👂', 2]), mx=5),
    think('How many mouths do you have?', 1, mx=5),
    think('How many eyes do you have?', 2, mx=5),
    think('Do you have more ears or more noses?', 'ears', ch=['ears', 'noses', 'the same'], why='2 ears are more than 1 nose. Numbers help us compare.'),
    think('Do you have more mouths or more noses?', 'the same', ch=['mouths', 'noses', 'the same'], why='1 mouth and 1 nose: neither is more. They are the same.'),
    say('When we want to remember how many, we write the number down. Here is the first number we count with: one.', big='1'),
    write(1, 'One is just a straight line, from the top down to the bottom.'),
    tapall('Here are some number cards. Tap every 1 you can find.', [2, 1, 3, 1, 2, 3, 1, 2, 3, 1], 1, cols=5),
    move('Stand up. Jump one time. Now jump two times. Spin round once. Spin round twice. Sit down again.'),
    do('If you could take only one toy on a trip, which one would you take? Go and get it. Now, what if you could take two toys? Bring the second one too.'),
    think('How many toys did you bring?', 2, mx=5),
    end('Well done! You have finished your first lesson about numbers.')]},
  {'title': 'Counting 1 to 3', 'aim': 'Writing 2; putting 1 and 2 together to make 3', 'cards': [
    tapall('Yesterday you met the number one. Tap all the 1s.', [3, 1, 2, 1, 3, 2, 1, 3], 1, cols=4),
    say('This is two. Two goes round a curve, then runs straight along the bottom.', big='2'),
    write(2, 'Start at the top, curve round to the right and down, then go straight along the bottom.'),
    tapall('Now tap all the 2s.', [2, 1, 3, 2, 2, 1, 3, 1], 2, cols=4),
    do('Take 2 popsicle sticks. Give 1 of them to Mum.', pic=sticks(2)),
    think('How many sticks do you have now?', 1, mx=5),
    think('Mum gives the stick back to you. How many do you have now?', 2, mx=5),
    think('Mum has 1 stick. Then she gets 2 more. How many does she have altogether?', 3, pic=sticks(1, 2), mx=5, hint='Count all the sticks, the first group and then the second.', why='1 and 2 make 3. This new number is three.'),
    say('This is three.', big='3'),
    think('What if Mum starts with 2 sticks and gets 1 more?', 3, pic=sticks(2, 1), mx=5, why='2 and 1 make 3, just like 1 and 2. Turning them round does not change how many.'),
    move('Close your eyes. Mum will clap. Listen and count the claps in your head.'),
    think('How many claps did you hear?', 3, mx=5, hint='Ask Mum to clap again, slowly.'),
    stop(),
    do('Make three piles of books: 1 book, then 2 books, then 3 books, from smallest to biggest. Count up the piles: 1, 2, 3. Now count back down: 3, 2, 1.'),
    end('Lovely counting today.')]},
  {'title': 'Pennies', 'aim': 'A penny is one cent; a little shop with 1¢, 2¢ and 3¢', 'cards': [
    do('Mum writes 1, 2 and 3 on three sticky notes. Put them in a row.', pic=cards(1, 2, 3)),
    think('Why do we write numbers down?', 'to remember how many', ch=['to remember how many', 'to make it pretty', 'no reason']),
    say('Today you will open a shop. We pay for things with money. The smallest coin is the penny. One penny is worth one cent.', pic=coins(1)),
    say('When we write money in cents, we put the cents sign after the number. One cent is written 1¢.', big='1¢'),
    do('Write the cents sign after each number on your sticky notes: 1¢, 2¢, 3¢. Now you have three price tags.'),
    do('Bring three of your favourite toys. Which one would you most like to keep? Give it the 3¢ tag. Which one would you least mind losing? Give it the 1¢ tag. Put the 2¢ tag on the last one.'),
    flash(coins(2), 2, q='Get ready. Mum will show you some pennies for just a moment. How many were there?', mx=5),
    flash(coins(3), 3, q='Again! How many pennies this time?', mx=5),
    think('Which time were there more pennies, the first time or the second?', 'second', ch=['first', 'second']),
    say('Now Mum is the shopper. She has 3 pennies.', pic=coins(3)),
    think('Can Mum buy all three toys with 3 pennies?', 'no', ch=['yes', 'no'], why='1¢ and 2¢ and 3¢ together are much more than 3¢.'),
    think('Mum buys the 1¢ toy. How many pennies does she have left?', 2, pic=coins(3), tap=True, mx=5, hint='Tap one penny for the toy. Count the ones left.'),
    think('Can she buy the 2¢ toy with what is left?', 'yes', ch=['yes', 'no'], why='She has 2 pennies left, and it costs 2¢.'),
    think('After she buys it, how many pennies does she have left?', 0, mx=5, why='2 pennies take away 2 leaves none at all.'),
    end('You ran your first shop!')]},
  {'title': '1 to 3 review', 'aim': 'Writing 3; before, after and between', 'cards': [
    do('Draw the cents sign in the air, nice and big.'),
    think('How do we write the number one?', 'a straight line down', ch=['a straight line down', 'a circle', 'a curve and a line along']),
    say('Today you will write three. Three is like two at the start: it curves round. But then it curves round again!', big='3'),
    write(3, 'Curve round to the middle, then curve round again to the bottom.'),
    move('Stand up. Find something in the room that is taller than you. Now find something shorter than you. Who is taller, you or Mum?'),
    order('Tap the dot cards in order, from the fewest dots to the most.', [1, 2, 3], [2, 0, 1], dots=True, done='1, 2, 3. Well done!'),
    think('What number comes after 2?', 3, mx=5),
    think('What number comes before 2?', 1, mx=5),
    think('What number is between 1 and 3?', 2, mx=5),
    think('Count back from 3. Which number do you say last?', 1, mx=5),
    stop(),
    say('Look at these 3 dots.', pic=dots(3)),
    think('Cover one dot with your finger. How many dots can you still see?', 2, pic=dots(3), tap=True, mx=5, hint='Tap a dot to cover it, then count the rest.'),
    think('Cover two dots. How many can you see now?', 1, pic=dots(3), mx=5),
    think('Cover all three. How many are left?', 0, pic=dots(3), mx=5),
    end('Great work with 1, 2 and 3.')]},
  {'title': 'The number chart', 'aim': 'Finding numbers on the chart; meeting 4 and 5', 'cards': [
    tapall('This is a number chart. It shows the numbers in order. Find every 3 you can see, and tap it.', chart(30), 3),
    mum('The 3 sits alone in 3, and inside 13, 23 and 30. She only needs to find the single 3 today; the chart only accepts the plain 3, so let her notice the others and talk about them.'),
    say('Look at the top row. After 3 comes a new number: four. Four is one more than three.', big='4'),
    say('And after four comes five.', big='5'),
    do('Point to each number in the top row as you count: 1, 2, 3, 4, 5. Now count back: 5, 4, 3, 2, 1.'),
    say('Use popsicle sticks to help you with these.', pic=sticks(5)),
    think('You have 1 stick but you need 4. How many more do you need?', 3, mx=5, hint='Put down 1 stick. Add more, counting, until you reach 4.'),
    think('You have 5 sticks and take 2 away. How many are left?', 3, pic=sticks(5), tap=True, mx=5),
    think('Which is more, 4 sticks or 5 sticks?', 5, ch=['4', '5']),
    think('How many legs does a dog have?', 4, pic=emo(['🐕', 1]), mx=5),
    think('A dog has 1 treat in the morning and 2 in the afternoon. How many treats is that?', 3, pic=emo(['🦴', 1], ['🦴', 2]), mx=5),
    think('3 take away 2 is how many?', 1, mx=5),
    do('Your turn! Ask Mum three questions of your own, using the numbers 1 to 5.'),
    end('You can count to five now!')]},
 ]})

# ---------------- WEEK 2 ----------------
W.append({'title': 'Numbers 4 to 6', 'overview': 'She writes 4, 5 and 6, finds all the ways to make 4, 5 and 6, meets the nickel (5 cents), and counts by twos.',
 'materials': ['8 small sweets or raisins', 'popsicle sticks', 'pennies and nickels (or 1¢ and 5¢ stand-ins)', '5 sticky notes', '5 school things to sell', 'two-colour counters (or buttons, two colours)'],
 'mental': [['1 and 3 make?', '4'], ['2 and 3 make?', '5'], ['4 take away 1?', '3'], ['How many pennies in a nickel?', '5'], ['Count by twos to 6', '2, 4, 6']],
 'days': [
  {'title': 'The number four', 'aim': 'Writing 4; ways to make 4', 'cards': [
    tapall('Tap every 4.', [3, 4, 1, 4, 2, 4, 3, 1], 4, cols=4),
    say('Four is made of three lines: down, then across, then one long line straight down through it.', big='4'),
    write(4, 'Go down and across, lift your pencil, then make a long line straight down through the middle.'),
    do('Lay out 4 sweets in a row, counting as you go: 1, 2, 3, 4.', pic=emo(['🍬', 4])),
    think('Take 1 sweet away. How many are left?', 3, pic=emo(['🍬', 4, 1]), mx=5),
    think('Start again with 4. Take 3 away. How many are left?', 1, pic=emo(['🍬', 4, 3]), mx=5),
    think('Split the 4 sweets into two equal piles. How many are in each pile?', 2, pic=emo(['🍬', 2], ['🍬', 2]), mx=5, why='2 and 2 make 4.'),
    do('In your notebook, draw a square. Next to it draw a long rectangle.'),
    think('How many sides does a square have?', 4, mx=6),
    think('How many sides does a rectangle have?', 4, mx=6),
    move('Close your eyes. Mum claps twice, then claps four times. Which time had more claps?'),
    think('4 dogs and 3 cats. How many more dogs than cats?', 1, pic=emo(['🐶', 4], ['🐱', 3]), mx=5, hint='Match each cat with a dog. How many dogs have no cat?'),
    think('The zoo wants 4 monkeys but has only 1. How many more does it need?', 3, mx=5),
    think('2 grown-up dolphins and 2 baby dolphins. How many dolphins altogether?', 4, pic=emo(['🐬', 2], ['🐬', 2]), mx=5),
    stop(),
    think('1 and 1 and 1 make?', 3, mx=5),
    think('1 and 2 and 1 make?', 4, mx=5),
    end('Now you may eat a sweet!')]},
  {'title': 'The number five', 'aim': 'Writing 5; all the ways to split 5', 'cards': [
    think('Count up to five. Then count back. What number do you end on?', 1, mx=5),
    flash(sticks(2, 3), 5, q='Look quickly! How many sticks?', mx=6),
    tapall('Find five 5s on the chart.', chart(20), 5),
    say('Five has a flat hat on top, a straight back, and a big round tummy.', big='5'),
    write(5, 'Start with the straight back going down, then the round tummy. Lift your pencil and put the flat hat on last.'),
    move('Clap five times. Tap your head four times. Turn round three times. Jump twice. Stamp once. Sit down!'),
    say('Five sticks can be shared between you and Mum in many ways.', pic=sticks(5)),
    think('Mum takes 1 stick. How many are yours?', 4, pic=sticks(1, 4), mx=5, why='1 and 4 make 5.'),
    think('Mum takes 2. How many are yours?', 3, pic=sticks(2, 3), mx=5, why='2 and 3 make 5.'),
    think('Mum takes 3. How many are yours?', 2, pic=sticks(3, 2), mx=5, why='3 and 2 make 5.'),
    think('Mum takes 4. How many are yours?', 1, pic=sticks(4, 1), mx=5, why='4 and 1 make 5.'),
    think('Which number is your favourite to write so far?', '5', ch=['1', '2', '3', '4', '5'], why='Any answer is right! Tell Mum why.') | {'a': 'any'},
    end('You found every way to make five.')]},
  {'title': 'The nickel', 'aim': 'A nickel is worth 5 pennies; paying and giving change', 'cards': [
    do('Count 5 pennies for Mum: 1, 2, 3, 4, 5.', pic=coins(5)),
    say('Here is a new coin: the nickel. One nickel is worth the same as five pennies, five cents.', pic=coins(nickel=1)),
    do('Swap your 5 pennies with Mum for her nickel. Did anyone lose money?'),
    do('Hold a penny and a nickel. Tell Mum three ways they are different.'),
    do('Write 1¢, 2¢, 3¢, 4¢ and 5¢ on five sticky notes. Choose five school things and put a price on each one. Now you are the shopkeeper.'),
    think('Mum buys the 4¢ thing and the 1¢ thing, and pays with one nickel. How much change does she get?', 0, mx=5, unit='¢', why='4¢ and 1¢ make 5¢, and a nickel is 5¢. No change.'),
    think('Mum asks to swap 3 pennies for a nickel. Is that fair?', 'no', ch=['yes', 'no'], why='A nickel is worth 5 pennies, not 3.'),
    think('Mum buys the 2¢ thing and gives you 3 pennies. How much extra did she pay?', 1, pic=coins(3), tap=True, mx=5, unit='¢'),
    think('Mum buys the 5¢ thing with a nickel. Does she get change?', 'no', ch=['yes', 'no']),
    think('Mum buys the 3¢ thing with a nickel. How much change do you give her?', 2, pic=coins(nickel=1), mx=5, unit='¢', hint='Change the nickel into 5 pennies in your head. Take 3 for the price.'),
    stop(),
    do('Now swap: Mum is the shopkeeper. You have two nickels. Buy at least three things.'),
    end('You can pay with nickels and pennies!')]},
  {'title': 'Practising 1 to 5', 'aim': 'All the facts up to 5, and little stories', 'cards': [
    think('One and one are how many?', 2, mx=5), think('Two and one are how many?', 3, mx=5), think('One and four are how many?', 5, mx=5),
    think('Two and two are how many?', 4, mx=5), think('Three and two are how many?', 5, mx=5),
    think('How many fingers are on one hand?', 5, pic=emo(['🖐️', 1]), mx=6),
    think('You hold up 3 fingers and fold 1 down. How many are still up?', 2, mx=5),
    think('A puppy has how many paws?', 4, mx=6),
    order('Put the dot cards in order, fewest to most.', [1, 2, 3, 4, 5], [3, 0, 4, 1, 2], dots=True),
    think('Ben had 1 marble. He found some more, and now he has 3. How many did he find?', 2, mx=5, hint='Start at 1 and count on to 3.'),
    think('5 mangoes are on the tree. You pick 2. How many are still on the tree?', 3, pic=emo(['🥭', 5, 2]), mx=5),
    move('Which is more likely: that you will have purple hair tomorrow, or that you will eat breakfast? That you will sleep tonight, or that you will be older than Mum tomorrow?'),
    think('You have 2 cents. How many more cents do you need to have 3 cents?', 1, mx=5, unit='¢'),
    think('Mei had 3 cents. How many more does she need to have 5 cents?', 2, mx=5, unit='¢'),
    think('Share 4 biscuits equally between you and Mum. How many does each of you get?', 2, pic=emo(['🍪', 4]), mx=5),
    stop(),
    think('5 children are on a sled at the top of the hill. At the bottom only 1 is still on it. How many fell off?', 4, mx=5),
    do('Tell Mum a little story about "five take away one".'),
    end('Five is a friend of yours now.')]},
  {'title': 'The number six', 'aim': 'Writing 6; counting by twos; ways to make 6', 'cards': [
    say('After five comes six.', big='6'),
    tapall('Find the 6s on the chart.', chart(20), 6),
    think('One pair of shoes. How many shoes?', 2, pic=emo(['👟', 2]), mx=8),
    think('Two pairs of shoes. How many shoes?', 4, pic=emo(['👟', 2], ['👟', 2]), mx=8),
    think('Three pairs of shoes. How many shoes?', 6, pic=emo(['👟', 2], ['👟', 2], ['👟', 2]), mx=8),
    say('2, 4, 6: this is counting by twos. These are called even numbers. On the chart, they skip every other square.'),
    write(6, 'Start at the top, swoop down and round, and curl into a little circle at the bottom.'),
    move('Jump three times. Turn round once. Hop four times on each foot. Count out loud to six.'),
    do('Put 6 counters in a row, all the same colour up. Turn over one counter at a time from the left, and say what makes 6 each time: "1 and 5 make 6".', pic=counters(6, 1)),
    think('2 counters turned over. How many are not?', 4, pic=counters(6, 2), mx=6, why='2 and 4 make 6.'),
    think('3 turned over. How many are not?', 3, pic=counters(6, 3), mx=6, why='3 and 3 make 6.'),
    think('5 turned over. How many are not?', 1, pic=counters(6, 5), mx=6, why='5 and 1 make 6.'),
    stop(),
    think('6 birds are on the fence and 1 flies away. How many are left?', 5, pic=emo(['🐦', 6, 1]), mx=6),
    think('6 apples are on the table. We take 3 on our walk. How many are left?', 3, mx=6),
    think('6 horses are in the field and 2 go out for a ride. How many are still in the field?', 4, mx=6),
    end('Six is done!')]},
 ]})

# ---------------- WEEK 3 ----------------
W.append({'title': 'Seven, plus and minus', 'overview': 'She writes 7 and meets the seven days of the week, then the plus, minus and equals signs, and writes her first equations. Practice comes from Strayer-Upton\'s first pages.',
 'materials': ['a calendar', 'popsicle sticks', '4 biscuits', 'two-colour counters', 'pennies and nickels'],
 'prep': 'Bake or cook something together outside lesson time this week, letting her count and measure.',
 'mental': [['3 and 4 make?', '7'], ['7 take away 2?', '5'], ['How many days in a week?', '7'], ['What day comes after Wednesday?', 'Thursday']],
 'days': [
  {'title': 'Seven, and the days of the week', 'aim': 'Writing 7; seven days make a week', 'cards': [
    think('In how many days did God make the world?', 6, mx=8),
    think('On which day did He rest?', 7, mx=8, why='The seventh day. Seven comes after six.'),
    say('This is seven.', big='7'),
    write(7, 'A line straight along the top, then a long slanting line down.'),
    say('Here is one week of a calendar. Each box is one day.', pic={'k': 'week'}),
    think('How many days are in one week?', 7, pic={'k': 'week'}, mx=8),
    say('A week has seven days because God worked for six days and rested on the seventh. Every calendar reminds us of how He made the world.'),
    order('Tap the days of the week in order, starting with Sunday.', ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], [3, 0, 5, 2, 6, 1, 4], done='Sunday, Monday, Tuesday, Wednesday, Thursday, Friday, Saturday.'),
    think('What day comes after Monday?', 'Tuesday', ch=['Sunday', 'Tuesday', 'Friday']),
    think('What day comes after Thursday?', 'Friday', ch=['Wednesday', 'Friday', 'Saturday']),
    do('Which day of the week is your favourite? Point to it on the calendar and tell Mum why.'),
    end('Seven days make one week.')]},
  {'title': 'The plus and equals signs', 'aim': 'Reading and writing 2 + 3 = 5', 'cards': [
    do('Lay out number cards 1 to 7 in order. Read them forwards, then backwards.'),
    think('1 stick and 2 sticks. How many is that?', 3, pic=sticks(1, 2), mx=8),
    say('When we put numbers together, it is called adding. This is the plus sign. It means "put together".', big='+'),
    say('So instead of saying "one put together with two", we can write 1 + 2. We read it "one plus two".'),
    say('When two amounts are exactly the same, we use the equals sign. It is two lines the same length.', big='='),
    say('An English teacher called Robert Recorde made up the equals sign more than 450 years ago. He chose two lines of the same length, because he said no two things could be more equal.'),
    eq('Write what the sticks show.', [2, '+', 3, '=', 5], [0, 1, 2, 3, 4], pic=sticks(2, 3), hint='First the 2 sticks, then the plus sign, then the 3 sticks, then equals, then how many altogether.'),
    eq('Finish the equation.', [1, '+', 2, '=', 3], [4], pic=sticks(1, 2)),
    eq('Finish this one.', [3, '+', 4, '=', 7], [4], pic=sticks(3, 4)),
    move('Mum closes her eyes. You clap 3 times. Can Mum tell how many?'),
    eq('2 birds sit on a wire, and 4 more come. Write the equation.', [2, '+', 4, '=', 6], [0, 1, 2, 3, 4], pic=emo(['🐦', 2], ['🐦', 4])),
    think('Is 1 + 3 = 4 true?', 'yes', ch=['yes', 'no'], why='1 and 3 make 4, so both sides are the same.'),
    do('In your notebook, write 2 + 5 = 7, each number and sign in its own square.'),
    end('Putting numbers together is called addition.')]},
  {'title': 'The minus sign', 'aim': 'Reading and writing 4 − 1 = 3', 'cards': [
    eq('What do these sticks show?', [2, '+', 4, '=', 6], [0, 1, 2, 3, 4], pic=sticks(2, 4)),
    say('Today you will meet another sign: the minus sign. It means "take away".', big='−'),
    do('Mum puts 4 biscuits in front of you. Eat one!', pic=emo(['🍪', 4, 1])),
    think('How many biscuits are left?', 3, pic=emo(['🍪', 4, 1]), mx=8),
    eq('We started with 4, took away 1, and 3 were left. Write it.', [4, '−', 1, '=', 3], [0, 1, 2, 3, 4], hint='How many did we start with? Then the take-away sign. How many were eaten? Then equals, and what is left.'),
    move('Jump forward five times. Take seven steps backward, counting down from 7. Do three star jumps. Sit down.'),
    think('You have 6 sticks and give Mum 4. How many are left?', 2, pic=sticks(6), tap=True, mx=8),
    eq('Write what you just did.', [6, '−', 4, '=', 2], [0, 1, 2, 3, 4]),
    think('Mum writes "5 − 2 3". What has she forgotten?', 'the equals sign', ch=['the equals sign', 'the plus sign', 'nothing']),
    say('Taking away with the minus sign is called subtraction.'),
    end('You may eat another biscuit. How many will be left then?')]},
  {'title': 'Practice with the signs', 'aim': 'Plus, minus and equals, with counters and stories', 'cards': [
    think('What does the equals sign mean?', 'both sides are the same amount', ch=['both sides are the same amount', 'put together', 'take away']),
    think('Which sign means "take away"?', '−', ch=['+', '−', '=']),
    eq('I have 2 counters and 1 is taken away. Write it.', [2, '−', 1, '=', 1], [0, 1, 2, 3, 4], pic=counters(2)),
    eq('You have 3 counters and I give you 2 more.', [3, '+', 2, '=', 5], [4], pic=counters(5, 3)),
    eq('You have 5 counters and give 3 to me.', [5, '−', 3, '=', 2], [4], pic=counters(5)),
    think('Sam had 2 white rabbits. His father gave him 5 rabbits more. How many rabbits did Sam have then?', 7, mx=10, src=SU + '4'),
    think('Ann had 3 cents. Her mother gave her 2 cents more. How many cents had she then?', 5, mx=10, unit='¢', src=SU + '4'),
    think('Ruth spent 4 cents for milk and 3 cents for crackers. How much did she spend for both?', 7, mx=10, unit='¢', src=SU + '4'),
    move('Take a sheet of paper. Draw a big rectangle. Put a triangle at the bottom and a circle in the middle. Put a square inside the circle.'),
    think('Jack has 7 marbles and loses 2 marbles. How many marbles has he left?', 5, pic=emo(['🔵', 7, 2]), mx=10, src=SU + '9'),
    think('George has 7¢. He spends 3¢ for candy. How many cents has he left?', 4, mx=10, unit='¢', src=SU + '9'),
    stop(),
    think('Billy had 5 little cakes. He ate 1 cake. How many cakes had he left?', 4, mx=10, src=SU + '9'),
    think('Will had 7 peanuts and ate 5 of them. How many peanuts did he have left?', 2, mx=10, src=SU + '10'),
    think('7 kittens are playing. 1 goes to sleep and 2 go for a drink. How many are still playing?', 4, pic=emo(['🐱', 7, 3]), mx=8, hint='Take away 1, then take away 2 more.'),
    end('You used all three signs today.')]},
  {'title': 'Practising 1 to 7', 'aim': 'Little money problems up to 7 cents', 'cards': [
    think('Alice has a nickel and two pennies. How many cents is that?', 7, pic=coins(2, 1), mx=10, unit='¢'),
    think('Harry has 6 cents. How much more does Alice have than Harry?', 1, mx=5, unit='¢'),
    think('Alice has 6 dolls. She gives 2 dolls to Rose. How many dolls has Alice left?', 4, mx=8, src=SU + '9'),
    think('A farmer has 7 horses. 3 are in the field and the rest in the stable. How many are in the stable?', 4, mx=8),
    think('7 eggs were in a basket. The cook used 5. How many were left?', 2, pic=emo(['🥚', 7, 5]), mx=8),
    think('If one apple costs 1 cent, how much do 5 apples cost?', 5, mx=10, unit='¢'),
    think('If one peach costs 2 cents, how much do 3 peaches cost?', 6, pic=emo(['🍑', 1], ['🍑', 1], ['🍑', 1]), mx=10, unit='¢', hint='2 cents, then 2 more, then 2 more.'),
    think('One pencil costs 2 cents. How many pencils can you buy for 6 cents?', 3, pic=coins(6), tap=True, mx=6, hint='Tap 2 pennies for each pencil.'),
    move('Listen with your eyes closed: Mum taps the table some times. How many taps?'),
    think('Ellen has 7 cents. Pears cost 2 cents each. How many pears can she buy?', 3, pic=coins(7), tap=True, mx=7, hint='Take 2 pennies at a time.', why='3 pears cost 6 cents, and she has 1 cent left over.'),
    think('How many cents will Ellen have left?', 1, mx=5, unit='¢'),
    end('You can shop up to seven cents!')]},
 ]})

# ---------------- WEEK 4 ----------------
W.append({'title': 'Eight, nine and zero', 'overview': 'She writes 8, 9 and 0, counts by threes, and finds that adding or taking away zero changes nothing. Now she can write every digit. The practice day uses Strayer-Upton\'s tenpins, bean bags and shop problems.',
 'materials': ['two-colour counters', 'popsicle sticks', 'beads (or buttons)', 'pennies and nickels'],
 'mental': [['4 and 4 make?', '8'], ['9 take away 1?', '8'], ['6 and 3 make?', '9'], ['5 plus 0?', '5'], ['Count by threes to 9', '3, 6, 9']],
 'days': [
  {'title': 'The number eight', 'aim': 'Writing 8; adding and taking away up to 8', 'cards': [
    order('Tap the numbers in order, smallest first.', ['1', '2', '3', '4', '5', '6', '7'], [4, 1, 6, 0, 3, 5, 2]),
    say('After seven comes eight.', big='8'),
    write(8, 'Start at the top and make an S, then come back up the other way to close it. Two loops, one on top of the other.'),
    think('Count back from 8 to 1 without looking. Which number comes after 5 when you count back?', 4, mx=8),
    eq('What do these counters show?', [2, '+', 3, '=', 5], [0, 1, 2, 3, 4], pic=counters(5, 2)),
    eq('8 − 2. Show it with counters, then finish it.', [8, '−', 2, '=', 6], [4], pic=counters(8, 2)),
    move('Find something in the room about as long as your hand. Then find something smaller, and something bigger.'),
    think('4 boys and 4 girls pull a rope. How many children are pulling?', 8, pic=emo(['👦', 4], ['👧', 4]), mx=10),
    think('Carmen had 8¢ and spent 4¢. How many cents does she have now?', 4, mx=10, unit='¢'),
    think('8 crows sat on the fence and 6 flew away. How many are on the fence?', 2, pic=emo(['🐦‍⬛', 8, 6]), mx=10),
    think('5 flowers came out yesterday and 3 more today. How many flowers is that?', 8, mx=10),
    stop(),
    think('Tom had 3¢ and he earned 5¢. How much did he have then?', 8, mx=10, unit='¢', src=SU + '8'),
    think('Tom now has 8¢. If he spends 3¢, how many cents has he left?', 5, mx=10, unit='¢', src=SU + '8'),
    end('Eight is done!')]},
  {'title': 'The number nine', 'aim': 'Writing 9; counting by threes', 'cards': [
    do('Lay out 9 sticks neatly, counting as you go.', pic=sticks(9)),
    say('This is nine. Today we write it with a straight line.', big='9'),
    think('Put the 9 sticks into piles of 3. How many piles?', 3, pic=sticks(3, 3, 3), mx=9),
    say('Count the piles by threes: 3, 6, 9. That is counting by threes!'),
    write(9, 'Make a little circle at the top, then a straight line down from its right side.'),
    move('Find one triangle, two squares and three rectangles in the room. If you cannot find them, draw them in the air.'),
    think('Jackie found 2 buttercups, 3 lilies and 2 roses. How many flowers?', 7, mx=10),
    think('Jenny had 9 pennies in her purse. 1 fell out. How many are left?', 8, pic=coins(9), tap=True, mx=10, unit='¢'),
    think('Michael held up 7 fingers, then hid one hand of 5 behind his back. How many fingers can you still see?', 2, mx=10),
    think('Jake had 6 raisins in one pile and 3 in another. How many altogether?', 9, mx=10),
    stop(),
    think('Janet had 9 jackstones. She gave 4 of them to her sister. How many jackstones had Janet left?', 5, mx=10, src=SU + '9'),
    think('Betty had 9¢ and spent 5¢ for candy. How many cents had Betty left?', 4, mx=10, unit='¢', src=SU + '10'),
    end('Nine is done. Only one more digit to go!')]},
  {'title': 'Zero', 'aim': 'Writing 0; adding and taking away zero', 'cards': [
    do('Close your eyes. Mum claps 7 times, then 4 times, then 2 times. Which time was the most? Which was the least?'),
    think('Listen once more. How many claps was that?', 0, mx=5, why='Mum did not clap at all! Not any is called zero.'),
    say('This is zero. It means not any, nothing at all.', big='0'),
    think('Mum has 0 toys and you have 1. Who has more?', 'me', ch=['me', 'Mum', 'the same'], why='Zero is less than one.'),
    write(0, 'Start at the top and go all the way round, back to where you began.'),
    say('Long ago people showed "nothing" in different ways. In India they used a dot. The Babylonians used two slanting wedges. The Maya of Central America drew a shell. Our round zero came from India.'),
    do('On a new page of your writing section, write 0 to 9 in a column, one under the other. Say each number as you write it. Now you can write any number at all!'),
    eq('2 + 0 = ?', [2, '+', 0, '=', 2], [4], pic=counters(2)),
    eq('6 − 0 = ?', [6, '−', 0, '=', 6], [4], pic=counters(6)),
    eq('9 + 0 = ?', [9, '+', 0, '=', 9], [4]),
    think('What happens when you add zero to a number?', 'it stays the same', ch=['it stays the same', 'it gets bigger', 'it becomes zero']),
    think('Elizabeth throws one bag into 5 and one into 2. What is her score?', 7, mx=10, src=SU + '3'),
    think('Fred\'s first bag falls on the floor. His second one also falls on the floor. Fred\'s score is 0 + 0. How many is that?', 0, mx=10, src=SU + '3'),
    stop(),
    think('Take 9 beads. 4 plus 2 is?', 6, mx=10),
    think('Plus 3 more?', 9, mx=10),
    think('Now take away 5.', 4, mx=10),
    think('Take away 4 more.', 0, mx=10),
    end('You know every digit, from 0 to 9!')]},
  {'title': '0 to 9 practice', 'aim': 'Tenpins, bean bags and shop problems', 'cards': [
    say('Some children are playing tenpins. Each child rolls two balls and adds the pins knocked down.'),
    think('Grace rolls a ball and knocks down 5 pins; then she rolls another ball and knocks down 3 pins. Her score is 5 and 3. Frank says that this makes 8. Is he right?', 'yes', ch=['yes', 'no'], src=SU + '1'),
    think('Edna knocked down 4, then 3. What is her score?', 7, mx=10, src=SU + '1'),
    think('Anna knocked down 8, then 1.', 9, mx=10, src=SU + '1'),
    think('John knocked down 1, then 4.', 5, mx=10, src=SU + '1'),
    think('Will knocked down 7, then 2.', 9, mx=10, src=SU + '1'),
    think('Bob knocked down 6, then 2.', 8, mx=10, src=SU + '1'),
    move('Play tenpins at home: stand up 9 plastic bottles and roll a ball. Add your two rolls!'),
    think('Tom throws one bag into 4. The other bag falls on the floor, so it counts 0. How many are 4 + 0?', 4, mx=10, src=SU + '3'),
    think('Jane bought a pencil for 2 cents and a balloon for 7 cents. How many cents did she spend?', 9, mx=10, unit='¢', src=SU + '4'),
    think('Elsa\'s doll had 3 pink dresses and 6 blue dresses. How many dresses had the doll?', 9, mx=10, src=SU + '4'),
    think('James put 5 cents in his new bank on Monday and 4 cents the next day. How much money was in the bank then?', 9, mx=10, unit='¢', src=SU + '4'),
    stop(),
    think('Charles had 8 rabbits, but 4 of them ran away. How many rabbits had Charles left?', 4, mx=10, src=SU + '9'),
    think('Lillian and Harry caught 8 fish. Mother cooked 5 fish for lunch. How many fish were left?', 3, mx=10, src=SU + '9'),
    think('George bought 8 white mice and put them in the barn. The next day he could find only 5 of them. How many mice had run away?', 3, mx=10, src=SU + '10'),
    end('Lots of practice today. Well done!')]},
  {'title': 'Review', 'aim': 'Everything so far, and writing 0 to 9', 'cards': [
    do('Write 0 to 9 on a fresh line in your notebook. Circle the one you write best.'),
    flash(dots(6), 6, mx=10), flash(coins(4, 1), 9, q='How many cents? Look fast!', mx=10),
    think('How many pennies make a nickel?', 5, mx=10),
    eq('Write it: 3 ducks on the pond, then 4 more come.', [3, '+', 4, '=', 7], [0, 1, 2, 3, 4], pic=emo(['🦆', 3], ['🦆', 4])),
    eq('Write it: 9 seals on the beach. 3 swim away.', [9, '−', 3, '=', 6], [0, 1, 2, 3, 4], pic=emo(['🦭', 9, 3])),
    think('What day comes after Saturday?', 'Sunday', ch=['Friday', 'Sunday', 'Monday']),
    think('Count by twos: 2, 4, 6, ... what comes next?', 8, mx=10),
    think('Count by threes: 3, 6, ... what comes next?', 9, mx=10),
    move('Count by twos and take a big hop forward for each one: 2, 4, 6, 8. Now count back to your seat.'),
    think('There were 2 whales below the cliff. Then they both swam away. How many are there now?', 0, mx=10),
    think('7 pieces of seaweed lay on the beach. The tide washed 4 away. How many were left?', 3, mx=10),
    end('That is the end of Week 4. You can count, write and work with every number from 0 to 9.')]},
 ]})

# the favourite-number card accepts any answer: give it its own check
for w in W:
    for d in w['days']:
        for c in d['cards']:
            if c.get('a') == 'any': c['t'] = 'say'; c['text'] = c.pop('q'); [c.pop(k, None) for k in ('a', 'ch', 'why', 'max')]

open('/home/claude/our-school-days/data/btmath.js', 'w').write('/* Arithmetic Year 1, Term 1 (trial, Weeks 1-4). Lessons written for this app following the order and kinds of activity of the Beauty & Truth Math AR.Y1 guide; its text is not reproduced. Problems marked Strayer-Upton are quoted from Strayer & Upton, Practical Arithmetics, First Book. */\nwindow.SDBTMATH = ' + json.dumps({'weeks': W}, ensure_ascii=False) + ';\n')
print(sum(len(d['cards']) for w in W for d in w['days']), 'cards in', sum(len(w['days']) for w in W), 'lessons')
