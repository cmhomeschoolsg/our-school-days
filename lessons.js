/* Lessons for the maths book, written to the child. Each lesson teaches one idea the Charlotte Mason way: something to do
   with her hands, a question to think about before the answer is given, the rule she has just found, and a few
   questions to try. The method of each comes from the book named in its "src" (Stephens, Ray's, Hall & Stevens,
   Hall & Knight); every "try" answer was checked by calculation. Keyed by the step id in number.js. */
window.SDLessons = {
"p6fdiv": [
{
"title": "Breaking things into parts",
"need": "Three paper strips, coloured pencils, your maths notebook",
"read": [
{
"open": [
"You have worked with fractions for years. Before you read on, say aloud everything you can remember about them: what they are, where you see them, how you write them."
]
},
{
"story": [
"The word fraction comes from the Latin frangere, which means \"to break\". A fraction is a broken piece of something whole.",
"About 3,500 years ago, an Egyptian scribe named Ahmes copied out a scroll of arithmetic problems. We call it the Rhind Papyrus, and it is kept in the British Museum. Its very first problems are about sharing loaves of bread among ten men.",
"In one, 9 loaves must be shared among 10 men. Nine loaves cannot be given out whole to ten people. So the loaves must be broken, and each man's share must come out exactly equal."
]
},
"Begin with something even simpler than bread: an apple.",
{
"ray": [
"An apple may be divided equally between two boys, by cutting it into two equal parts.",
"An apple may be divided equally among three boys, by cutting it into three equal parts.",
"These equal parts into which a unit may be divided are called fractions."
]
},
{
"do": "Fold one strip in half, one into thirds and one into fourths. Shade one part of each. Lay the three strips one above the other."
},
{
"fig": "bars",
"bars": 3,
"d": 2,
"shade": 1,
"cap": [
"One half, one third, one fourth"
],
"rows": [
[
2,
1
],
[
3,
1
],
[
4,
1
]
]
},
{
"ask": "Which shaded part is the largest? Which is the smallest? Why?",
"then": "The half is the largest and the fourth the smallest. The less the number of parts into which a unit is divided, the greater the size of each part."
},
{
"mind": "Close your eyes and picture the three strips. Now picture a strip cut into ten parts, and one into a hundred. How big is one part of each?"
},
{
"ray": [
"A fraction is expressed in words by two numbers; the first numbers the parts, the second names them; the first number is called the numerator, the second is called the denominator."
]
},
{
"ask": "In 3/4, which number tells how many parts are taken? Which tells what kind of parts they are?",
"then": "3 is the numerator: it numbers the parts, three of them. 4 is the denominator: it names them, fourths."
},
{
"break": "Stand up. Jump 3 times, then hop on one foot 4 times. You did 3 + 4 movements: what fraction of them were jumps?"
},
"Now back to the loaves. A fraction may also be thought of as a division: the numerator is the dividend and the denominator is the divisor. So 9 loaves shared among 10 men is 9 ÷ 10, and each man's share is 9/10 of a loaf.",
{
"ask": "If 2 apples are shared equally among 3 boys, how much does each boy get?",
"then": "Each boy gets 1/3 of each apple, which is 2/3 of an apple. 1/3 of 2 is 2/3."
},
{
"notebook": "Start a page in the reference section of your notebook called \"All About Fractions\". Copy the two sentences about the numerator and the denominator, and draw your three strips under them. You will add to this page all week."
}
],
"src": "Ray's New Practical Arithmetic (1877), Arts. 92–97; Rhind Papyrus, Problem 6",
"extra": [
"If you have time: Ahmes gave each of the 10 men 2/3 + 1/5 + 1/30 of a loaf. Add these three fractions. Do you get 9/10?"
],
"tell": "Tell Mum what a fraction is, what the numerator and the denominator do, and how Ahmes's loaves show that a fraction is a division.",
"try": [
[
"In 5/8, how many parts are taken?",
"5"
],
[
"In 5/8, into how many equal parts is the unit divided?",
"8"
],
[
"Which is larger: 1/6 or 1/9? Type the larger one.",
"1/6"
],
[
"9 loaves are shared equally among 10 men. What fraction of a loaf does each man get?",
"9/10"
],
[
"2 apples are shared equally among 3 boys. How much does each boy get?",
"2/3 of an apple"
]
],
"more": [
[
"In 5/7, how many parts are taken?",
"5"
],
[
"In 6/8, how many parts are taken?",
"6"
],
[
"In 2/6, how many parts are taken?",
"2"
],
[
"Which is larger: 1/5 or 1/3? Type the larger one.",
"1/3"
],
[
"Which is larger: 1/11 or 1/2? Type the larger one.",
"1/2"
],
[
"1 cakes are shared equally among 12 people. What fraction of one does each get?",
"1/12"
],
[
"7 pizzas are shared equally among 11 people. What fraction of one does each get?",
"7/11"
],
[
"7 loaves are shared equally among 8 people. What fraction of one does each get?",
"7/8"
],
[
"5 melons are shared equally among 11 people. What fraction of one does each get?",
"5/11"
],
[
"In 7/10, how many parts are taken?",
"7"
],
[
"In 10/12, how many parts are taken?",
"10"
],
[
"In 2/10, how many parts are taken?",
"2"
]
]
},
{
"title": "Dividing the numerator",
"need": "A paper strip, coloured pencils, your notebook",
"read": [
{
"open": [
"Yesterday you learnt that the numerator numbers the parts and the denominator names them. Look at 6/7. How many parts are there, and what are they called?"
]
},
"Here is a question about buying ribbon.",
{
"ray": [
"1. If 3 yards of ribbon cost 6/7 of a dollar, what will 1 yard cost?"
]
},
{
"do": "Draw a line 7 cm long and mark each centimetre: it is cut into sevenths. Colour 6 of the sevenths. Now put a ring round the 6 coloured sevenths in 3 equal groups."
},
{
"fig": "bars",
"d": 7,
"shade": 6,
"group": 2,
"cap": [
"6/7 of the strip",
"Three groups of 2/7: 6/7 ÷ 3 = 2/7"
]
},
{
"ask": "How many sevenths are in each group?",
"then": "2 sevenths. 6 sevenths shared into 3 groups is 2 sevenths in each."
},
{
"ray": [
"Explanation: 6/7 is to be divided into 3 equal parts. Each part will be 2/7; for 6/7 = 2/7 + 2/7 + 2/7."
]
},
{
"ask": "Look at the two terms. Which one changed? Which one stayed the same? Why did it stay the same?",
"then": "The numerator 6 was divided by 3 and became 2. The denominator stayed 7, because the parts are still sevenths: there are only fewer of them."
},
{
"rule": "A fraction is divided by dividing the numerator."
},
{
"mind": "Picture 8/9 as eight small coloured squares in a row of nine. Now see them in 4 equal groups in your mind. How many ninths in each group?"
},
{
"ex": [
"8/9 ÷ 4",
"8 ninths into 4 equal groups: 8 ÷ 4 = 2",
"each group is 2 ninths: 8/9 ÷ 4 = 2/9"
],
"title": "Every step"
},
{
"break": "Stretch break: reach up high and count to 7 slowly, one count for each seventh."
},
{
"game": "Make up a story that 9/10 ÷ 3 would answer, like the ribbon story. Tell it to Mum and solve it."
},
{
"notebook": "Add to your \"All About Fractions\" page: \"A fraction is divided by dividing the numerator\", with a small drawing of 6/7 in 3 groups."
}
],
"src": "Ray's New Practical Arithmetic (1877), Arts. 101, 119",
"book": [
0,
4,
10
],
"tell": "Show Mum with your strip why 6/7 ÷ 3 is 2/7, and say what happened to each term.",
"try": [
[
"6/7 ÷ 3",
"2/7"
],
[
"8/9 ÷ 4",
"2/9"
],
[
"9/10 ÷ 3",
"3/10"
],
[
"If 7 pounds of rice cost 14/25 of a dollar, what will 1 pound cost?",
"2/25 of a dollar"
]
],
"more": [
[
"6/7 ÷ 2",
"3/7"
],
[
"2/4 ÷ 2",
"1/4"
],
[
"8/9 ÷ 2",
"4/9"
],
[
"4/9 ÷ 4",
"1/9"
],
[
"5/8 ÷ 5",
"1/8"
],
[
"3/4 ÷ 3",
"1/4"
],
[
"4/5 ÷ 4",
"1/5"
],
[
"9/11 ÷ 3",
"3/11"
],
[
"3/9 ÷ 3",
"1/9"
],
[
"5/9 ÷ 5",
"1/9"
],
[
"4/9 ÷ 2",
"2/9"
],
[
"3/5 ÷ 3",
"1/5"
]
]
},
{
"title": "When the numerator will not divide",
"need": "Two paper strips, your notebook",
"read": [
{
"open": [
"Yesterday you divided 6/7 by 3 by dividing the numerator. Say the rule aloud. Now try 2/3 ÷ 3. What goes wrong?"
]
},
"2 will not divide by 3. Two thirds cannot be shared into 3 groups of whole thirds. Ahmes had the same trouble with his loaves: when the bread would not share out evenly, the Egyptians cut it into smaller pieces, thirds and fifths and even thirtieths, until every man's share was equal. Let us do the same.",
{
"do": "Fold a strip into 3 equal parts and shade 2 of them. Now fold the whole strip again so that every third is cut into 3 equal smaller pieces."
},
{
"fig": "bars",
"d": 3,
"shade": 2,
"sub": 3,
"group": 2,
"cap": [
"2/3: two parts, which will not share into 3",
"Cut each third into 3: 2/3 = 6/9",
"Share 6/9 into 3 groups: 2/9 each"
],
"note": "Watch it twice: the shaded amount never changes, only the size of the parts."
},
{
"ask": "How many small pieces are in the whole strip now? What is each piece called? How many are shaded?",
"then": "9 pieces in the whole strip, so each is a ninth. The 2 shaded thirds are now 6 shaded ninths. The shaded amount has not changed: 2/3 = 6/9."
},
{
"ray": [
"Multiplying both terms of a fraction by the same number does not change its value."
]
},
{
"ask": "Now share the 6 shaded ninths into 3 equal groups. How much is in each?",
"then": "2 ninths. 6/9 ÷ 3 = 2/9, by dividing the numerator, which you learnt yesterday."
},
{
"ex": [
"2/3 ÷ 3",
"Step 1: 2/3 = 6/9   (both terms × 3; the value is not changed)",
"Step 2: 6/9 ÷ 3 = 2/9   (divide the numerator)",
"So 2/3 ÷ 3 = 2/9"
],
"title": "Every step"
},
{
"break": "Stand up and fold your arms. Unfold them. Fold them the other way. Sit down."
},
{
"ask": "Compare 2/3 with the answer 2/9. Which term changed, and how?",
"then": "The numerator is still 2. The denominator was multiplied by 3. There are the same number of parts, 2, but each part is only one-third as large: ninths instead of thirds."
},
{
"ray": [
"A fraction is divided by multiplying the denominator. Thus, if the denominator of 2/3 be multiplied by 3, the result will be 2/9; in 2/9 there are the same number of parts as in 2/3, but the parts are only one-third as large."
]
},
{
"mind": "Close your eyes. See 3/5 of a strip. Cut every fifth in half in your mind. What are the small pieces called? How many are coloured? Now share them between 2."
},
{
"ex": [
"At 2 dollars a yard, what part of a yard can be bought for 3/5 of a dollar?",
"3/5 must be divided by 2.",
"3 will not divide by 2, so multiply the denominator: 3/5 ÷ 2 = 3/10",
"3/10 of a yard can be bought."
],
"title": "Another question"
},
{
"make": "Choose a fraction of your own whose numerator will not divide by 4. Divide it by 4 both ways: the long way with Steps 1 and 2, and the short way of multiplying the denominator. Do you get the same answer?"
},
{
"notebook": "Add the second rule to \"All About Fractions\", with your drawing of 2/3 becoming 6/9 and then 2/9."
}
],
"src": "Ray's New Practical Arithmetic (1877), Arts. 101, 119",
"book": [
1,
7
],
"extra": [
"If you have time: when the numerator will divide, either way works. Divide 4/5 by 2 both ways and show that 4/10 reduced to lowest terms is 2/5."
],
"tell": "Fold a strip for Mum and show why 2/3 ÷ 3 is 2/9. Use the words numerator and denominator.",
"try": [
[
"3/5 ÷ 2",
"3/10"
],
[
"1/2 ÷ 3",
"1/6"
],
[
"3/4 ÷ 5",
"3/20"
],
[
"2/3 ÷ 4 (give the answer in lowest terms)",
"1/6"
],
[
"If 1 orange cost 3 cents, what part of an orange could be bought for 1/2 a cent?",
"1/6 of an orange"
]
],
"more": [
[
"3/7 ÷ 4",
"3/28"
],
[
"5/7 ÷ 6",
"5/42"
],
[
"1/4 ÷ 4",
"1/16"
],
[
"3/4 ÷ 2",
"3/8"
],
[
"1/9 ÷ 2",
"1/18"
],
[
"1/3 ÷ 4",
"1/12"
],
[
"2/3 ÷ 5",
"2/15"
],
[
"5/9 ÷ 6",
"5/54"
],
[
"7/8 ÷ 4",
"7/32"
],
[
"1/2 ÷ 5",
"1/10"
],
[
"2/9 ÷ 6",
"1/27"
],
[
"5/8 ÷ 4",
"5/32"
]
]
},
{
"title": "How many times is a fraction contained?",
"need": "Four paper strips, your notebook",
"read": [
{
"open": [
"Say both rules for dividing a fraction by a whole number. Then work 3/4 ÷ 2 in your head."
]
},
"So far you have divided a fraction into equal parts. But division asks a second question as well: how many times is one number contained in another? 12 ÷ 3 asks: how many threes are there in 12?",
{
"ask": "How many times is 2/7 contained in 6/7? (How many 2-sevenths are there in 6-sevenths?)",
"then": "3 times. Both are sevenths, so you only need to ask how many 2s are in 6. 6/7 ÷ 2/7 = 3."
},
{
"rule": "When two fractions have the same denominator, divide the numerators."
},
{
"ray": [
"3. At 2/3 of a cent for 1 apple, how many can be bought for 4 cents?"
]
},
{
"do": "Lay out 4 strips. Fold each into thirds. Then ring the thirds in pairs."
},
{
"fig": "bars",
"bars": 4,
"d": 3,
"shade": 12,
"group": 2,
"cap": [
"4 whole strips",
"12 thirds, in groups of 2/3: 6 groups"
]
},
{
"ask": "In 4 strips, how many thirds are there?",
"then": "12 thirds. To change a whole number to thirds, multiply it by 3: 4 = 12/3."
},
{
"ask": "How many times is 2 thirds contained in 12 thirds?",
"then": "6 times. 12/3 ÷ 2/3 = 12 ÷ 2 = 6 apples."
},
{
"ex": [
"4 ÷ 2/3",
"Step 1: 4 = 12/3   (change the integer to thirds)",
"Step 2: 12/3 ÷ 2/3 = 12 ÷ 2 = 6   (same denominator: divide the numerators)"
],
"title": "Every step"
},
{
"ray": [
"Solution: For 1/3 of a cent 1/2 an apple can be bought, and for 3/3, or 1 cent, 3 times 1/2 = 3/2 of an apple; then, for 4 cents, there can be bought 4 times 3/2 = 6 apples."
]
},
{
"ask": "Here is the same question worked another way. Which way do you find easier to see?",
"then": "Either is right. This way works out how much 1 cent buys first; the strips count how many 2/3s fit into 4."
},
{
"break": "How many times is a half-turn contained in 2 whole turns? Stand up and find out by turning."
},
{
"mind": "Picture 3 whole kaya toasts, each cut into halves. How many halves? Now picture them handed out a half at a time. How many people get a piece?"
},
{
"game": "Make up a shopping story that 6 ÷ 3/4 would answer, in Singapore dollars. Solve it and check it with strips."
},
{
"notebook": "Add to \"All About Fractions\": \"When two fractions have the same denominator, divide the numerators,\" with your 4 strips in pairs of thirds."
}
],
"src": "Ray's New Practical Arithmetic (1877), Arts. 103, 119",
"book": [
2,
5,
8
],
"tell": "Tell Mum, step by step, how you found how many apples at 2/3 of a cent can be bought for 4 cents.",
"try": [
[
"6/7 ÷ 2/7",
"3"
],
[
"9/10 ÷ 3/10",
"3"
],
[
"At 1/2 a cent each, how many apples can be bought for 3 cents?",
"6"
],
[
"4 ÷ 2/3",
"6"
],
[
"At 3/4 of a dollar per yard, how many yards of cloth can you buy for 6 dollars?",
"8 yards"
]
],
"more": [
[
"8/11 ÷ 2/11",
"4"
],
[
"10/11 ÷ 2/11",
"5"
],
[
"4/10 ÷ 1/10",
"4"
],
[
"3/11 ÷ 1/11",
"3"
],
[
"4/7 ÷ 1/7",
"4"
],
[
"9 ÷ 1/4",
"36"
],
[
"2 ÷ 1/3",
"6"
],
[
"9 ÷ 1/2",
"18"
],
[
"5 ÷ 1/4",
"20"
],
[
"3/12 ÷ 1/12",
"3"
],
[
"4/5 ÷ 2/5",
"2"
],
[
"5/12 ÷ 1/12",
"5"
]
]
},
{
"title": "Dividing by one part, such as 1/5",
"read": [
"How many times is 1/5 contained in 1? Five times, because 1 = 5/5. So dividing by 1/5 gives five times as many as dividing by 1.",
{
"ask": "How many times is 1/5 contained in 3?",
"then": "15 times: 3 = 15/5, and 15 fifths ÷ 1 fifth = 15."
},
{
"ask": "How many times is 1/5 contained in 3/4? The denominators are different, so give them the same denominator first.",
"then": "3/4 = 15/20 and 1/5 = 4/20. 15/20 ÷ 4/20 = 15/4 = 3 3/4."
},
{
"ex": [
"3/4 ÷ 1/5",
"Step 1: 3/4 = 15/20 and 1/5 = 4/20   (same denominator)",
"Step 2: 15 ÷ 4 = 15/4 = 3 3/4",
"Notice: 3/4 × 5 = 15/4 as well."
],
"title": "Every step"
},
{
"rule": "To divide by 1/5, multiply by 5. To divide by 1/8, multiply by 8: the answer is as many times larger as there are parts in the unit."
}
],
"src": "Ray's New Practical Arithmetic (1877), Art. 119",
"book": [
6,
9,
20
],
"tell": "Tell Mum why dividing by 1/5 makes an answer 5 times as large.",
"try": [
[
"2 ÷ 1/5",
"10"
],
[
"3/4 ÷ 1/5",
"3 3/4"
],
[
"At 1/5 of a dollar per yard, how many yards of muslin can be bought for 9/10 of a dollar?",
"4 1/2 yards"
],
[
"1/2 ÷ 1/50",
"25"
]
],
"more": [
[
"2 1/2 ÷ 1/9",
"22 1/2"
],
[
"1 1/3 ÷ 1/9",
"12"
],
[
"2/3 ÷ 1/8",
"5 1/3"
],
[
"1/5 ÷ 1/10",
"2"
],
[
"3 ÷ 1/4",
"12"
],
[
"4 ÷ 1/7",
"28"
],
[
"1/3 ÷ 1/7",
"2 1/3"
],
[
"1 1/4 ÷ 1/9",
"11 1/4"
],
[
"5 ÷ 1/4",
"20"
],
[
"1/2 ÷ 1/9",
"4 1/2"
],
[
"2 ÷ 1/7",
"14"
],
[
"5 ÷ 1/7",
"35"
]
]
},
{
"title": "Dividing by any fraction: the rule",
"read": [
"Divide 3/4 by 4/5. You can do it in two steps, using what you already know.",
{
"ex": [
"4/5 is the same as 1/5 of 4",
"Step 1: 3/4 ÷ 4 = 3/16   (multiply the denominator)",
"Step 2: but we were to divide by only 1/5 of 4, so the answer must be 5 times as large: 5 × 3/16 = 15/16"
],
"title": "Two steps"
},
{
"ask": "Why must the answer be 5 times as large in Step 2?",
"then": "Because the divisor we used, 4, was 5 times too large. Dividing by a smaller number gives a larger answer."
},
{
"ask": "Work out 3/4 × 5/4. What do you notice?",
"then": "3/4 × 5/4 = 15/16, the same answer. Dividing by 4 and multiplying by 5 is the same as multiplying by 5/4, which is 4/5 with its terms turned over."
},
{
"rule": "To divide by a fraction: multiply the dividend by the divisor with its terms inverted."
},
{
"ex": [
"2/3 ÷ 3/4",
"= 2/3 × 4/3   (divisor inverted)",
"= 8/9"
],
"title": "Using the rule"
},
{
"ask": "Check 2/3 ÷ 3/4 = 8/9 the slow way, with a common denominator.",
"then": "2/3 = 8/12 and 3/4 = 9/12; 8/12 ÷ 9/12 = 8 ÷ 9 = 8/9. The same."
}
],
"src": "Ray's New Practical Arithmetic (1877), Art. 119",
"book": [
22,
3
],
"tell": "Tell Mum the two steps for 3/4 ÷ 4/5, and how they lead to the rule.",
"try": [
[
"3/4 ÷ 4/5",
"15/16"
],
[
"2/3 ÷ 3/4",
"8/9"
],
[
"5/6 ÷ 2/3",
"1 1/4"
],
[
"At 2/3 of a cent for 1 apple, how many apples can be bought for 3/4 of a cent?",
"1 1/8 apples"
]
],
"more": [
[
"1/3 ÷ 1/4",
"1 1/3"
],
[
"1/6 ÷ 1/7",
"1 1/6"
],
[
"3/4 ÷ 1/4",
"3"
],
[
"1/2 ÷ 1/9",
"4 1/2"
],
[
"2/5 ÷ 1/2",
"4/5"
],
[
"1/2 ÷ 6/7",
"7/12"
],
[
"5/6 ÷ 1/9",
"7 1/2"
],
[
"1/5 ÷ 3/5",
"1/3"
],
[
"2/3 ÷ 7/8",
"16/21"
],
[
"1/2 ÷ 1/6",
"3"
],
[
"2/3 ÷ 1/6",
"4"
],
[
"3/8 ÷ 2/7",
"1 5/16"
]
]
},
{
"title": "Integers, mixed numbers and cancelling",
"read": [
"Three more things to remember when you use the rule. Each one is something you have learnt before.",
{
"ex": [
"Rem. 1. Express integers in the form of fractions: 6 = 6/1.",
"Rem. 2. Reduce mixed numbers to improper fractions: 2 2/5 = 12/5.",
"Rem. 3. Indicate the operation and cancel whenever you can."
],
"title": "Remember"
},
{
"ex": [
"4 1/2 ÷ 1 1/3",
"Step 1: 4 1/2 = 9/2 and 1 1/3 = 4/3   (Rem. 2)",
"Step 2: 9/2 × 3/4   (divisor inverted)",
"Step 3: = 27/8 = 3 3/8"
],
"title": "Every step"
},
{
"ex": [
"22 ÷ 5 1/2",
"Step 1: 22 = 22/1 and 5 1/2 = 11/2   (Rem. 1 and 2)",
"Step 2: 22/1 × 2/11   (divisor inverted)",
"Step 3: cancel 11 from 22 and 11: 2/1 × 2/1 = 4"
],
"title": "With cancelling"
},
{
"ask": "Before working 30 ÷ 3 3/4, will the answer be more or less than 30?",
"then": "Less, because you are dividing by more than 1. A quick guess like this catches mistakes."
}
],
"src": "Ray's New Practical Arithmetic (1877), Art. 119, Rem. 1–3",
"book": [
11,
12,
13,
14,
15,
16,
17,
18,
19,
21
],
"tell": "Work 6 ÷ 2 2/5 aloud for Mum, saying what you do at each step and why.",
"try": [
[
"4 1/2 ÷ 1 1/3",
"3 3/8"
],
[
"22 ÷ 5 1/2",
"4"
],
[
"6 ÷ 2 2/5",
"2 1/2"
],
[
"2 2/5 ÷ 6",
"2/5"
],
[
"30 ÷ 3 3/4",
"8"
]
],
"more": [
[
"5 ÷ 1 2/3",
"3"
],
[
"6 2/5 ÷ 4 1/2",
"1 19/45"
],
[
"9 ÷ 4 4/5",
"1 7/8"
],
[
"14 ÷ 4 1/2",
"3 1/9"
],
[
"25 ÷ 4 1/2",
"5 5/9"
],
[
"3 3/4 ÷ 5",
"3/4"
],
[
"2 7/12 ÷ 1 5/6",
"1 9/22"
],
[
"3 2/5 ÷ 2 2/3",
"1 11/40"
],
[
"30 ÷ 3 2/5",
"8 14/17"
],
[
"25 ÷ 3 1/2",
"7 1/7"
],
[
"28 ÷ 4 3/5",
"6 2/23"
],
[
"23 ÷ 2 1/2",
"9 1/5"
]
]
}
],
"p6pct": [
{
"title": "Percentage increase and decrease",
"need": "Two price tags from a sale, if you have them",
"read": [
"A shop raises the price of a book from $20 to $25. It has gone up by $5. But is $5 a big rise or a small one? On a $20 book it is a lot; on a $500 bicycle it is hardly anything. So we compare the change with where we started.",
{
"rule": "Percentage change = the change ÷ the starting amount × 100."
},
{
"ex": [
"$20 → $25: the change is $5",
"5 ÷ 20 × 100 = 25%: an increase of 25%"
],
"title": "The book"
},
"The gain or loss per cent is always reckoned on the cost, that is, on the starting amount, never on the new one.",
{
"ask": "A price goes up by 50% and then comes down by 50%. Is it back where it started? Try it with $100.",
"then": "$100 goes up to $150; 50% of $150 is $75, so it comes down to $75. Not back where it started, because the second 50% is of a bigger number."
}
],
"src": "Ray's Practical Arithmetic, Arts. 243–247",
"tell": "Tell Mum why \"a 50% rise then a 50% fall\" does not bring a price back to where it started.",
"try": [
[
"A price goes from $20 to $25. What is the percentage increase?",
"25%"
],
[
"A price goes from $50 to $40. What is the percentage decrease?",
"20%"
],
[
"A plant grew from 80 cm to 100 cm. What is the percentage increase?",
"25%"
],
[
"$80 goes up by 15%. What is the new price?",
"$92"
]
]
},
{
"title": "Finding the whole",
"read": [
"Sometimes you know a part and its percentage, but not the whole. 30% of the children in a hall are 12 children: how many children are there?",
{
"ask": "If 30% is 12 children, what is 10%?",
"then": "4 children, a third of 12."
},
{
"ask": "Then what is 100%?",
"then": "40 children: ten lots of 10%."
},
{
"rule": "To find the whole, find 1% (or 10%) first, then 100%."
},
{
"ex": [
"After a 20% discount you pay $48.",
"You paid 80% of the usual price: 80% is $48",
"10% is $6, so 100% is $60. The usual price was $60."
],
"title": "A sale"
}
],
"src": "Ray's Practical Arithmetic, Arts. 243–247",
"tell": "Tell Mum how you found the usual price of the bag, and how you could check your answer.",
"try": [
[
"25% of a number is 20. What is the number?",
"80"
],
[
"40% of a sum of money is $60. What is the whole sum?",
"$150"
],
[
"15% of a number is 45. What is the number?",
"300"
],
[
"After a 20% discount, a bag costs $48. What was the usual price?",
"$60"
]
]
}
],
"p6ratio": [
{
"title": "What a ratio is",
"need": "Beads or beans in two colours",
"read": [
{
"do": "Lay out a pattern: 2 red beans, then 3 white beans. Do it again, and again."
},
"However long the row gets, for every 2 red there are 3 white. We say the ratio of red to white is 2 : 3.",
{
"ask": "After two rounds there are 4 red and 6 white. Is the pattern any different?",
"then": "No. 4 : 6 is the same ratio as 2 : 3. They are equivalent ratios, just as 4/6 is the same as 2/3."
},
{
"rule": "To write a ratio in its simplest form, divide both numbers by the same number, as far as it will go."
},
{
"ex": [
"12 : 18 → divide both by 6 → 2 : 3",
"15 : 10 → divide both by 5 → 3 : 2"
],
"title": "Simplest form"
},
"Order matters: red to white is 2 : 3, but white to red is 3 : 2."
],
"tell": "Tell Mum what \"2 : 3\" means, using the beans.",
"try": [
[
"Write 12 : 18 in its simplest form.",
"2 : 3"
],
[
"Write 15 : 10 in its simplest form.",
"3 : 2"
],
[
"Red to white beans are 2 : 3. There are 8 red beans. How many white?",
"12"
],
[
"There are 6 boys and 9 girls. Write the ratio of girls to boys in its simplest form.",
"3 : 2"
]
]
},
{
"title": "Sharing in a ratio",
"read": [
"Share 20 beans between two people in the ratio 2 : 3.",
{
"do": "Count out 20 beans. Give 2 to the first person and 3 to the second, then again, until they are gone."
},
{
"ask": "How many beans did each person get? How many beans went out in each round?",
"then": "8 and 12. Each round gave out 2 + 3 = 5 beans, so there were 20 ÷ 5 = 4 rounds."
},
{
"rule": "Add the parts of the ratio to find how many parts in all. Divide to find one part. Then multiply."
},
{
"ex": [
"$35 shared in the ratio 3 : 4",
"3 + 4 = 7 parts; one part is $35 ÷ 7 = $5",
"Shares: 3 × $5 = $15 and 4 × $5 = $20"
],
"title": "Money"
},
"A ratio can have three terms. 1 : 2 : 3 has 6 parts."
],
"tell": "Tell Mum how you would share $35 in the ratio 3 : 4 if you had no pencil.",
"try": [
[
"$35 is shared in the ratio 3 : 4. What is the larger share?",
"$20"
],
[
"45 sweets are shared in the ratio 2 : 7. What is the smaller share?",
"10"
],
[
"60 is divided in the ratio 3 : 2. What is the larger part?",
"36"
],
[
"60 is shared in the ratio 1 : 2 : 3. What is the largest share?",
"30"
]
]
},
{
"title": "Proportions",
"read": [
"7 is to 14 as 9 is to what number? Two ratios that are equal make a proportion.",
{
"ask": "How is 14 made from 7?",
"then": "It is twice 7. So the missing number is twice 9: 18."
},
"Shop sums work the same way. If 12 yards of cloth cost $48, what do 8 yards cost?",
{
"ex": [
"12 yards cost $48",
"1 yard costs $48 ÷ 12 = $4",
"8 yards cost 8 × $4 = $32"
],
"title": "Find one first"
},
{
"rule": "When it is not easy to see, find the cost of one, then of as many as you want."
}
],
"src": "Ray's Practical Arithmetic, Arts. 202–203",
"tell": "Tell Mum the \"find one first\" way, with a shopping example of your own.",
"try": [
[
"5 is to 7 as 10 is to what number?",
"14"
],
[
"If 12 yards cost $48, what will 8 yards cost?",
"$32"
],
[
"3 pens cost $4.50. What do 7 pens cost?",
"$10.50"
],
[
"4 is to 10 as 6 is to what number?",
"15"
]
]
}
],
"p6alg": [
{
"title": "Letters for numbers",
"need": "A small bag and some beans",
"read": [
{
"story": [
"About 1,200 years ago, a scholar in Baghdad named al-Khwarizmi wrote a book on solving problems with an unknown number. One word in its title, al-jabr, gave us our word \"algebra\"."
]
},
{
"do": "Put some beans in a bag without counting them, and close it. Put 3 loose beans beside it."
},
"Nobody knows how many beans are in the bag, so call that number n. The bag and the loose beans are n + 3 beans. Two such bags and 3 loose beans are 2n + 3.",
"How algebra is written: 2n means 2 × n; ab means a × b. The 2 in 2n is called the coefficient. Do not mix up 3a, which is a + a + a, with a³, which is a × a × a.",
{
"ex": [
"If n = 5:",
"2n + 3 = 2 × 5 + 3 = 13"
],
"title": "Substitution: give the letter its number"
},
{
"rule": "A term with a nought in it is nought: if d = 0, then 9d = 0."
}
],
"src": "Hall & Knight, Elementary Algebra for Schools, Ch. I–II",
"tell": "Tell Mum what n stands for in \"2n + 3\", using the bags of beans.",
"try": [
[
"If n = 5, find 2n + 3.",
"13"
],
[
"If a = 4, find 3a.",
"12"
],
[
"If a = 2 and b = 3, find ab + a.",
"8"
],
[
"If n = 3, find 4n − 5.",
"7"
],
[
"If a = 2, b = 3, c = 1, d = 0, find 6a + 5b − 8c + 9d.",
"19"
]
]
},
{
"title": "Adding like terms",
"read": [
"Five bags and seven more bags of the same kind are twelve bags: 5n + 7n = 12n. 5n and 7n are called like terms.",
"Bags and loose beans are not alike, so they stay apart: 3n + 2 + n + 4 = 4n + 6.",
{
"ask": "Why can you not add 4n + 6 to make 10n?",
"then": "Because 6 loose beans are not 6 bags. You do not know how many beans a bag holds."
},
{
"rule": "Add or take away like terms only; letters and plain numbers stay separate."
}
],
"src": "Hall & Knight, Elementary Algebra for Schools, Ch. II",
"tell": "Tell Mum which terms in 3n + 2 + n + 4 can be added, and why.",
"try": [
[
"Simplify 3n + 2 + n + 4, then find its value when n = 5.",
"26"
],
[
"Simplify 2a + 3a, then find its value when a = 7.",
"35"
],
[
"Simplify 6k − 2k + 5, then find its value when k = 3.",
"17"
]
]
},
{
"title": "Equations",
"read": [
"An equation says two things are equal, like a balance with the same weight on each side. 2x + 5 = 17 is true for only one value of x.",
"Here is the rule: any term may be moved to the other side of the equation by changing its sign. Taking 5 from both sides of the balance is the same as moving + 5 across as − 5.",
{
"ex": [
"2x + 5 = 17",
"2x = 17 − 5 = 12",
"x = 6",
"Check: 2 × 6 + 5 = 17 ✓"
],
"title": "Solve, then check"
},
{
"ex": [
"3x + 15 = x + 25",
"3x − x = 25 − 15",
"2x = 10, so x = 5",
"Check: 3 × 5 + 15 = 30 and 5 + 25 = 30 ✓"
],
"title": "A harder one"
},
{
"rule": "Always put your answer back into both sides to check it."
}
],
"src": "Hall & Knight, Elementary Algebra for Schools, Ch. VIII–IX",
"tell": "Solve 2x + 5 = 17 out loud for Mum and show her how you checked it.",
"try": [
[
"Solve x + 7 = 15.",
"x = 8"
],
[
"Solve 3x = 21.",
"x = 7"
],
[
"Solve 2x + 5 = 17.",
"x = 6"
],
[
"Solve 3x + 15 = x + 25.",
"x = 5"
]
]
}
],
"p6circle": [
{
"title": "Round things and π",
"need": "Compasses, string, a ruler, three round tins or plates",
"read": [
{
"do": "Draw a circle with compasses. Draw several lines from the centre to the edge and measure them."
},
"Every one is the same length: that length is the radius. A line straight across through the centre is the diameter, two radii long. The distance all the way round is the circumference.",
{
"do": "Wrap string once round a tin, mark it, and measure the string. Measure the tin straight across. Divide the first by the second. Do the same with two more round things."
},
{
"ask": "What did you get each time?",
"then": "A little over 3 every time, whatever the size. This number is called π (pi). It is about 3.14, or about 22/7."
},
{
"story": [
"More than 2,000 years ago Archimedes of Syracuse showed that π lies between 3 10/71 and 3 1/7, by fitting shapes with many straight sides inside and outside a circle."
]
},
{
"rule": "Circumference = π × diameter."
}
],
"src": "Hall & Stevens, Ch. IV; Ray's Practical Arithmetic, Art. 315",
"tell": "Tell Mum what you found with the string and the tins, and what π is.",
"try": [
[
"A circle has a diameter of 10 cm. Find its circumference. (π = 3.14)",
"31.4 cm"
],
[
"A circle has a radius of 7 cm. Find its circumference. (π = 22/7)",
"44 cm"
],
[
"A wheel has a diameter of 20 cm. How far does it roll in one turn? (π = 3.14)",
"62.8 cm"
]
]
},
{
"title": "The area of a circle",
"need": "A paper circle, scissors",
"read": [
{
"do": "Fold a paper circle in half, then in quarters, then eighths, then sixteenths. Open it and cut along the folds. Lay the slices in a row, points up and points down in turn, pushed together."
},
{
"ask": "What shape do they nearly make?",
"then": "Nearly a rectangle. Its height is the radius. Its length is half the circumference, half of π × diameter, which is π × radius."
},
"So the area is length × height = π × radius × radius.",
{
"rule": "Area of a circle = π × radius × radius."
},
{
"ex": [
"Radius 10 cm, π = 3.14",
"3.14 × 10 × 10 = 314 cm²"
],
"title": "For example"
}
],
"src": "Ray's Practical Arithmetic, Art. 317",
"tell": "Tell Mum how the cut-up circle shows that the area is π × radius × radius.",
"try": [
[
"Find the area of a circle of radius 10 cm. (π = 3.14)",
"314 cm²"
],
[
"Find the area of a circle of radius 7 cm. (π = 22/7)",
"154 cm²"
],
[
"Find the area of a semicircle of radius 14 cm. (π = 22/7)",
"308 cm²"
],
[
"Find the area of a quarter circle of radius 10 cm. (π = 3.14)",
"78.5 cm²"
]
]
},
{
"title": "Semicircles and quarter circles",
"read": [
"A semicircle is half a circle. Its curved edge is half the circumference. But its perimeter, the whole way round, also has the straight edge across, the diameter.",
{
"ex": [
"Semicircle with diameter 14 cm, π = 22/7",
"curved edge: 22/7 × 14 ÷ 2 = 22 cm",
"perimeter: 22 + 14 = 36 cm"
],
"title": "Do not forget the straight edge"
},
{
"ask": "A quarter circle has radius 7 cm. How many straight edges does it have?",
"then": "Two, each a radius long. Its perimeter is a quarter of the circumference + 7 + 7."
}
],
"tell": "Draw a quarter circle for Mum and show her every edge you have to add for its perimeter.",
"try": [
[
"Find the perimeter of a semicircle of diameter 14 cm. (π = 22/7)",
"36 cm"
],
[
"Find the perimeter of a quarter circle of radius 7 cm. (π = 22/7)",
"25 cm"
],
[
"Find the perimeter of a semicircle of diameter 10 cm. (π = 3.14)",
"25.7 cm"
]
]
}
],
"p6vol": [
{
"title": "Finding a missing measurement",
"need": "Some unit cubes",
"read": [
"You know that volume = length × breadth × height. Turn it round and it finds a missing measurement.",
{
"do": "Build a layer of cubes 4 long and 3 wide. How many cubes in the layer? Now build up until you have 36 cubes."
},
{
"ask": "How many layers high is it?",
"then": "3 layers: 36 cubes ÷ 12 in a layer. Height = volume ÷ area of the base."
},
{
"rule": "Height = volume ÷ (length × breadth). A cube's edge is the number that, multiplied by itself three times, gives its volume."
}
],
"src": "Ray's Practical Arithmetic, Art. 320",
"tell": "Tell Mum how you would find the height of a box if you knew its volume and its base.",
"try": [
[
"A box has a volume of 240 cm³. Its base is 8 cm by 6 cm. How high is it?",
"5 cm"
],
[
"A cube has a volume of 64 cm³. How long is each edge?",
"4 cm"
],
[
"A cuboid has a volume of 360 cm³, length 10 cm and height 4 cm. What is its breadth?",
"9 cm"
]
]
},
{
"title": "Water in tanks",
"need": "A rectangular container, a measuring jug, a ruler",
"read": [
"A cube 10 cm each way holds exactly 1 litre. So 1 litre = 1000 cm³, and 1 ml = 1 cm³.",
{
"do": "Measure the inside of your container. Pour in 500 ml of water and measure how deep it is. Work out the volume from the depth and check it against the jug."
},
{
"ex": [
"A tank 30 cm by 20 cm holds 12 litres of water.",
"12 litres = 12 000 cm³",
"depth = 12 000 ÷ (30 × 20) = 20 cm"
],
"title": "How deep is the water?"
}
],
"tell": "Tell Mum how many cm³ make a litre, and how you know.",
"try": [
[
"A tank 50 cm by 40 cm has water 30 cm deep. How many litres of water are in it?",
"60"
],
[
"A tank 30 cm by 20 cm holds 12 litres. How deep is the water, in cm?",
"20 cm"
],
[
"2 litres of water are poured into a tank with a base 20 cm by 10 cm. By how many cm does the water rise?",
"10 cm"
]
]
}
],
"p6angles": [
{
"title": "Parallel lines and the angles they make",
"need": "Ruler, set square, tracing paper, protractor",
"read": [
{
"do": "Draw two parallel lines with your set square and ruler, then a line crossing both. Number the eight angles. Trace one angle and slide the tracing to see which others it fits exactly."
},
{
"ask": "Which angles are equal?",
"then": "The angles in matching positions at each crossing (corresponding angles), and the angles on opposite sides of the crossing line between the parallels (alternate angles, the Z shape)."
},
{
"ask": "The two angles between the parallels on the same side: what do they add up to?",
"then": "180°. They make a C or U shape."
},
{
"rule": "Corresponding angles are equal; alternate angles are equal; the angles between the parallels on the same side add up to 180°."
}
],
"src": "Hall & Stevens, Ch. VII",
"tell": "Draw the Z and the C shapes for Mum and say which angles are equal and which add up to 180°.",
"try": [
[
"A line crosses two parallel lines making an angle of 57°. What is the alternate angle?",
"57°"
],
[
"The same line: what is the angle between the parallels on the same side as the 57° angle?",
"123°"
],
[
"A line crosses two parallels making an angle of 117°. What is the corresponding angle?",
"117°"
]
]
},
{
"title": "Reasoning step by step",
"read": [
"In a figure, you rarely find an angle in one go. You find one you can, then use it to find the next, giving a reason each time.",
{
"rule": "Angles on a line: 180°. Angles at a point: 360°. Angles in a triangle: 180°. Opposite angles of a parallelogram are equal; angles next to each other in it add to 180°."
},
{
"ex": [
"An isosceles triangle has 40° at the top.",
"The other two angles share 180° − 40° = 140°, and they are equal.",
"Each is 70°."
],
"title": "One step at a time"
}
],
"tell": "Find an angle for Mum and give your reason at every step.",
"try": [
[
"An isosceles triangle has an angle of 40° at its top. What is each base angle?",
"70°"
],
[
"A parallelogram has an angle of 65°. What is the angle next to it?",
"115°"
],
[
"Three angles at a point are 100°, 120° and 90°. What is the fourth?",
"50°"
],
[
"A right-angled triangle has an angle of 35°. What is the third angle?",
"55°"
]
]
}
],
"p6avg": [
{
"title": "What an average is",
"need": "Some unit cubes or coins",
"read": [
{
"do": "Build three towers of cubes: 3, 5 and 7 high. Now move cubes from tall towers to short ones until all three are the same height."
},
{
"ask": "How high is each tower now?",
"then": "5. Nothing was added or taken away; the 15 cubes were just shared out evenly. 5 is the average."
},
{
"rule": "Average = total ÷ number of items."
},
"Averages price a mixture too: 4 lb of tea at 40 cents and 6 lb at 50 cents make 10 lb that cost $4.60 in all, so the mixture is worth 46 cents a pound."
],
"src": "Ray's Practical Arithmetic, Art. 260",
"tell": "Show Mum with the towers what an average is.",
"try": [
[
"Find the average of 4, 6, 8 and 10.",
"7"
],
[
"Find the average of 12, 15 and 18.",
"15"
],
[
"Find the average of 3 kg, 5 kg, 6 kg and 10 kg.",
"6 kg"
]
]
},
{
"title": "Using the average backwards",
"read": [
"If you know the average and how many items there are, you know the total: total = average × number of items.",
{
"ex": [
"The average of 4 numbers is 15, so their total is 60.",
"A fifth number, 20, is added: the total is 80.",
"The new average is 80 ÷ 5 = 16."
],
"title": "A new number joins"
},
{
"ask": "Your average for 3 tests is 80. What must you score on the 4th to make your average 82?",
"then": "You need a total of 82 × 4 = 328. You have 240, so you need 88."
}
],
"tell": "Tell Mum why knowing an average tells you the total, too.",
"try": [
[
"The average of 5 numbers is 8. What is their total?",
"40"
],
[
"The average of 4 numbers is 15. A fifth number, 20, is added. What is the new average?",
"16"
],
[
"Your average over 3 tests is 80. What must you score on the 4th test to make the average 82?",
"88"
]
]
}
],
"p5num": [
{
"title": "Numbers to ten million",
"need": "A place-value chart with a millions period",
"read": [
"To read a long number, point it off into groups of three from the right. The groups are called periods: units, thousands, millions.",
{
"ex": [
"4050607 → 4 | 050 | 607",
"four million, fifty thousand, six hundred and seven"
],
"title": "Read each period, then say its name"
},
{
"do": "Find a big number in real life: Singapore's population, or the distance to the Moon in kilometres. Write it with its periods and read it aloud."
},
{
"rule": "Each place is worth ten times the place on its right."
}
],
"src": "Ray's Practical Arithmetic, Art. 13",
"tell": "Read a seven-figure number to Mum and tell her how the periods help.",
"try": [
[
"Write four million fifty thousand six hundred and seven in figures.",
"4050607"
],
[
"What is the value of the 7 in 7406035?",
"7000000"
],
[
"Write one million thirty thousand in figures.",
"1030000"
],
[
"What number is 100 000 more than 2 950 000?",
"3050000"
]
]
}
],
"p5order": [
{
"title": "Which comes first?",
"read": [
"2 + 3 × 4: is it 20 or 14? Mathematicians agreed long ago on an order, so that everyone gets the same answer.",
{
"rule": "Brackets first. Then × and ÷ from left to right. Then + and − from left to right."
},
{
"ex": [
"2 + 3 × 4 = 2 + 12 = 14",
"(2 + 3) × 4 = 5 × 4 = 20"
],
"title": "The brackets change it"
},
{
"ask": "Make up a story for each: one where you buy 2 apples and 3 bags of 4 oranges; one where 2 boys and 3 girls each get 4 sweets.",
"then": "The first is 2 + 3 × 4 = 14 pieces of fruit. The second is (2 + 3) × 4 = 20 sweets."
}
],
"tell": "Tell Mum the order and make up a number story for (2 + 3) × 4.",
"try": [
[
"2 + 3 × 4",
"14"
],
[
"(2 + 3) × 4",
"20"
],
[
"20 − 12 ÷ 4",
"17"
],
[
"(20 − 12) ÷ 4",
"2"
],
[
"6 × 5 − 4 × 3",
"18"
]
]
}
],
"p5tens": [
{
"title": "Multiplying and dividing by 10, 100 and 1000",
"need": "A place-value chart, a metre rule",
"read": [
"Multiply 2.07 by 10 and every digit moves one place to the left, becoming ten times bigger: 20.7. Another way to see it: the point moves one place to the right for each nought.",
{
"rule": "To multiply by 10, 100 or 1000, move the point 1, 2 or 3 places right. To divide, move it left, putting noughts in front where needed."
},
{
"ex": [
"18.3 ÷ 100 = 0.183",
"0.6 × 1000 = 600",
"× 300 is × 3, then × 100"
],
"title": "Examples"
},
{
"do": "On the metre rule: 1 m = 100 cm, so 4.5 m = 450 cm. And 1 kg = 1000 g, so 1.25 kg = 1250 g."
}
],
"src": "Ray's Practical Arithmetic, Arts. 182–184",
"tell": "Tell Mum how you change 2.5 km into metres, and why it works.",
"try": [
[
"2.07 × 10",
"20.7"
],
[
"18.3 ÷ 100",
"0.183"
],
[
"4.5 m in cm",
"450 cm"
],
[
"1250 g in kg",
"1.25 kg"
],
[
"0.36 × 300",
"108"
]
]
}
],
"p5fdiv": [
{
"title": "A fraction is a division",
"need": "3 paper circles (draw round a cup), scissors",
"read": [
{
"open": [
"7/2 as a mixed number? How did you find it?"
]
},
{
"do": "Cut out 3 paper circles. Share them equally among 4 people: cut each circle into 4 equal parts and give each person one part from every circle."
},
{
"fig": "bars",
"rows": [
[
4,
1
],
[
4,
1
],
[
4,
1
]
],
"cap": [
"One share: 1/4 of each of 3 circles = 3/4"
]
},
{
"ask": "How much does each person get?",
"then": "1/4 of each of the 3 circles, which is 3 fourths: 3/4 of a circle. So 3 ÷ 4 = 3/4."
},
"The fraction 3/4 can be read in two ways: 3 of the 4 equal parts of one whole, or 3 wholes shared into 4. Both give the same amount. So a fraction is a division written down: the numerator is divided by the denominator.",
{
"ray": [
"Divide 3 apples between 2 boys, giving to each the same amount.",
"Solution.—Each boy will receive 1/2 of 3 apples, which is 3/2 = 1 1/2 apples."
]
},
{
"rule": "A whole number divided by a whole number can be written as a fraction: 3 ÷ 4 = 3/4, and 7 ÷ 3 = 7/3 = 2 1/3."
},
{
"ex": [
"If 3 yards of cloth cost $5, what is the price per yard?",
"Step 1: $5 ÷ 3 = 5/3 of a dollar",
"Step 2: 5/3 = 1 2/3",
"The price is $1 2/3 a yard"
],
"title": "Every step"
},
"Division also asks how many times one number is contained in another, and the answer can be a fraction too.",
{
"ray": [
"For 5 cents, how many apples can I buy at 2 cents each?",
"Solution.—I can buy as many apples as 2 cents are contained times in 5 cents, which are 5/2 = 2 1/2."
]
},
{
"mind": "Picture 5 pizzas on a table and 8 children. Each pizza is cut into 8 slices. How many slices does each child get, and what fraction of a pizza is that?"
},
{
"break": "Share 2 big steps among 3 small steps: take 2 big strides, then cover the same distance in 3 equal small steps. Each small step is 2/3 of a stride."
},
{
"notebook": "Draw the 3 circles shared among 4 and write 3 ÷ 4 = 3/4. Copy the rule."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lesson XXV; Ray's New Practical Arithmetic (1877), Art. 97",
"tell": "Tell Mum why 3 ÷ 4 is the same as 3/4, using your paper circles.",
"try": [
[
"3 ÷ 4 as a fraction",
"3/4"
],
[
"5 ÷ 2 as a mixed number",
"2 1/2"
],
[
"7 ÷ 3 as a mixed number",
"2 1/3"
],
[
"A grocer gave 4 oranges to 3 boys to share equally. What was each boy's share?",
"1 1/3 oranges"
],
[
"At $3 a yard, how many yards of cloth can be bought for $7?",
"2 1/3 yards"
]
],
"more": [
[
"16 ÷ 3 as a mixed number",
"5 1/3"
],
[
"7 ÷ 6 as a mixed number",
"1 1/6"
],
[
"11 ÷ 4 as a mixed number",
"2 3/4"
],
[
"14 ÷ 6 as a mixed number",
"2 1/3"
],
[
"11 ÷ 2 as a mixed number",
"5 1/2"
],
[
"10 ÷ 7 as a mixed number",
"1 3/7"
],
[
"11 pizzas are shared equally among 4 children. How much pizza does each child get?",
"2 3/4 pizzas"
],
[
"11 pizzas are shared equally among 5 children. How much pizza does each child get?",
"2 1/5 pizzas"
],
[
"1 ÷ 9 as a fraction",
"1/9"
],
[
"9 ÷ 7 as a mixed number",
"1 2/7"
],
[
"4 ÷ 6 as a fraction",
"2/3"
],
[
"1 ÷ 3 as a fraction",
"1/3"
]
]
},
{
"title": "Fractions as decimals",
"need": "Your notebook",
"read": [
{
"open": [
"3 ÷ 4 = ? as a fraction. What does 0.7 mean?"
]
},
"You know that 0.7 means 7 tenths and 0.25 means 25 hundredths. So when a fraction has 10 or 100 as its denominator, you can write it straight away as a decimal: 7/10 = 0.7 and 25/100 = 0.25.",
{
"ex": [
"3/5 as a decimal",
"Step 1: 5 goes into 10, so change to tenths: 3/5 = 6/10",
"Step 2: 6/10 = 0.6"
],
"title": "First way: make tenths or hundredths"
},
{
"ex": [
"7/20 as a decimal",
"Step 1: 20 goes into 100: 100 ÷ 20 = 5",
"Step 2: 7/20 = 35/100",
"Step 3: 35/100 = 0.35"
],
"title": "First way again"
},
"But 8 does not go into 10 or 100. For 1/8 use what you learnt yesterday: a fraction is a division. 1/8 = 1 ÷ 8.",
"Writing 1 as 1.000 does not change its value: 1 whole is 10 tenths, or 100 hundredths, or 1000 thousandths. So you can keep dividing past the decimal point.",
{
"ex": [
"1/8 as a decimal",
"Step 1: 1/8 = 1 ÷ 8 = 1.000 ÷ 8",
"Step 2: 10 tenths ÷ 8 = 1 tenth, remainder 2 tenths",
"Step 3: 2 tenths = 20 hundredths; ÷ 8 = 2 hundredths, remainder 4 hundredths",
"Step 4: 4 hundredths = 40 thousandths; ÷ 8 = 5 thousandths, remainder 0",
"So 1/8 = 0.125"
],
"title": "Second way: divide"
},
{
"rule": "To change a fraction to a decimal, divide the numerator by the denominator, writing noughts after the decimal point as you need them."
},
{
"ask": "What is 2/3 as a decimal? What do you notice?",
"then": "2 ÷ 3 = 0.666… and the 6s never stop. Rounded to 2 decimal places, 2/3 ≈ 0.67."
},
{
"ask": "Change 2 1/2 to a decimal.",
"then": "The whole number stays in front of the point: 1/2 = 0.5, so 2 1/2 = 2.5."
},
{
"break": "Stand up and count in eighths of a metre as decimals: 0.125, 0.25, 0.375, 0.5 … Step forward a little on each one."
},
{
"notebook": "Make a table of fractions you meet often with their decimals: 1/2, 1/4, 3/4, 1/5, 1/8, 1/10, 1/3."
}
],
"src": "Ray's New Practical Arithmetic (1877), Art. 185",
"book": [
0,
2
],
"tell": "Change 1/8 to a decimal for Mum, saying what happens at each step of the division.",
"try": [
[
"3/5 as a decimal",
"0.6"
],
[
"3/4 as a decimal",
"0.75"
],
[
"7/20 as a decimal",
"0.35"
],
[
"1/8 as a decimal",
"0.125"
],
[
"2 1/2 as a decimal",
"2.5"
]
],
"more": [
[
"1 3/4 as a decimal",
"1.75"
],
[
"3/25 as a decimal",
"0.12"
],
[
"1/4 as a decimal",
"0.25"
],
[
"1 3/25 as a decimal",
"1.12"
],
[
"23/50 as a decimal",
"0.46"
],
[
"1/5 as a decimal",
"0.2"
],
[
"1 3/5 as a decimal",
"1.6"
],
[
"1/2 as a decimal",
"0.5"
],
[
"3 1/2 as a decimal",
"3.5"
],
[
"2 2/5 as a decimal",
"2.4"
],
[
"3 21/25 as a decimal",
"3.84"
],
[
"1 37/50 as a decimal",
"1.74"
]
]
}
],
"p5fmix": [
{
"title": "Adding mixed numbers",
"need": "Paper strips, your notebook",
"read": [
{
"open": [
"How many fourths are in 1 1/4? How many thirds in 2 1/3?"
]
},
"There are two ways to add mixed numbers. The first changes them to improper fractions.",
{
"ray": [
"Bought 1 1/4 yards of muslin at one store, and 2 1/3 yards at another: how many yards did I purchase?",
"Solution.—1 1/4 = 5/4; 2 1/3 = 7/3. I purchased 5/4 + 7/3 = 3 7/12 yards."
]
},
{
"ex": [
"1 1/4 + 2 1/3",
"Step 1: 1 1/4 = 5/4 and 2 1/3 = 7/3",
"Step 2: 5/4 = 15/12 and 7/3 = 28/12",
"Step 3: 15/12 + 28/12 = 43/12 = 3 7/12"
],
"title": "First way: improper fractions"
},
"With bigger whole numbers that makes big numerators. So here is a second way.",
{
"ray": [
"The integral and the fractional parts of mixed numbers may be added separately and their sums then united."
]
},
{
"ex": [
"1 1/4 + 2 1/3",
"Step 1: the wholes: 1 + 2 = 3",
"Step 2: the fractions: 1/4 + 1/3 = 3/12 + 4/12 = 7/12",
"Step 3: united: 3 + 7/12 = 3 7/12"
],
"title": "Second way: wholes and fractions separately"
},
{
"ask": "Add 2 1/2 and 3 2/3 the second way. What happens to the fractions?",
"then": "Wholes: 2 + 3 = 5. Fractions: 1/2 + 2/3 = 3/6 + 4/6 = 7/6, which is more than one whole: 7/6 = 1 1/6. So the answer is 5 + 1 1/6 = 6 1/6. Carry the whole into the whole numbers, just as you carry a ten."
},
{
"ask": "Which way would you choose for 16 2/3 + 12 3/4? Why?",
"then": "The second way: 16 + 12 = 28, and 2/3 + 3/4 = 8/12 + 9/12 = 17/12 = 1 5/12, so 29 5/12. As improper fractions the numerators would be 50 and 51, much harder to handle."
},
{
"break": "Walk 1 1/2 big steps, then 2 1/2 more. How many big steps altogether?"
},
{
"notebook": "Work 2 1/2 + 3 2/3 both ways, side by side, and tick the way you like better."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lesson XXX; Ray's New Practical Arithmetic (1877), Art. 111, Rem. 2",
"book": [
0,
3
],
"tell": "Add 2 1/2 and 3 2/3 for Mum the second way, and tell her what you do when the fractions add up to more than 1.",
"try": [
[
"1 1/4 + 2 1/3",
"3 7/12"
],
[
"2 1/2 + 3 2/3",
"6 1/6"
],
[
"3 2/3 + 4 5/6",
"8 1/2"
],
[
"I planted 2 1/2 acres in corn and 8 2/3 acres in oats. How many acres did I plant?",
"11 1/6 acres"
],
[
"1 3/4 + 2 1/2",
"4 1/4"
]
],
"more": [
[
"6 1/6 + 8 3/5",
"14 23/30"
],
[
"7 1/8 + 9 7/10",
"16 33/40"
],
[
"4 2/3 + 8 1/5",
"12 13/15"
],
[
"4 2/3 + 5 1/2",
"10 1/6"
],
[
"4 7/12 + 5 1/2",
"10 1/12"
],
[
"2 2/3 + 1 3/5",
"4 4/15"
],
[
"4 2/3 + 7 3/8",
"12 1/24"
],
[
"3 1/3 + 9 1/2",
"12 5/6"
],
[
"6 5/6 + 6 3/4",
"13 7/12"
],
[
"6 1/2 + 7 2/3",
"14 1/6"
],
[
"7 5/6 + 8 2/3",
"16 1/2"
],
[
"8 3/8 + 6 1/10",
"14 19/40"
]
]
},
{
"title": "Taking away mixed numbers",
"need": "Paper strips, your notebook",
"read": [
{
"open": [
"2 1/2 + 3 2/3 = ? What did you do with the 7/6?"
]
},
"Taking away is easy when the first fraction is the bigger one: 5 2/3 − 4 1/2 = (5 − 4) + (4/6 − 3/6) = 1 1/6. But what if it is smaller?",
{
"ray": [
"Take 2 2/3 from 5 1/6.",
"Solution.—We can not subtract 2/3 from 1/6; but we can take 1 from 5, and can subtract 2/3 from 1 1/6. 1 1/6 − 2/3 = 1/2, 4 − 2 = 2; 2 + 1/2 = 2 1/2."
]
},
"This is the same as taking 1 ten from the tens when the ones are too small in 52 − 27.",
{
"ex": [
"5 1/6 − 2 2/3",
"Step 1: 2/3 = 4/6, and 4/6 cannot be taken from 1/6",
"Step 2: take 1 from the 5: 5 1/6 = 4 + 1 1/6 = 4 7/6",
"Step 3: fractions: 7/6 − 4/6 = 3/6 = 1/2",
"Step 4: wholes: 4 − 2 = 2",
"So 5 1/6 − 2 2/3 = 2 1/2"
],
"title": "Every step"
},
{
"ask": "Check 5 1/6 − 2 2/3 = 2 1/2 by adding.",
"then": "2 1/2 + 2 2/3 = 4 + 3/6 + 4/6 = 4 + 7/6 = 5 1/6. Correct."
},
{
"ask": "What is 5 − 2/3?",
"then": "Take 1 from the 5 and write it as 3/3: 5 = 4 3/3. Then 4 3/3 − 2/3 = 4 1/3."
},
{
"ask": "Jane gave 1 3/4 oranges to Mary and 2 1/3 to Lucy. How much more did she give to Lucy than to Mary?",
"then": "2 1/3 − 1 3/4 = 2 4/12 − 1 9/12. 4/12 is too small, so take 1: 1 16/12 − 1 9/12 = 7/12 of an orange."
},
{
"break": "Take 4 big steps forward and 1 1/2 steps back. Where are you? Count it out."
},
{
"notebook": "Write the solution for 5 1/6 − 2 2/3. Then show the check by adding."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lesson XXXI; Ray's New Practical Arithmetic (1877), Art. 114",
"book": [
4,
5,
6,
7,
8
],
"tell": "Work 5 1/6 − 2 2/3 for Mum and explain why you took 1 from the 5.",
"try": [
[
"5 1/6 − 2 2/3",
"2 1/2"
],
[
"4 1/4 − 2 3/4",
"1 1/2"
],
[
"5 − 2/3",
"4 1/3"
],
[
"7 2/3 − 4 3/4",
"2 11/12"
],
[
"Jane gave 1 3/4 oranges to Mary and 2 1/3 to Lucy. How much more did Lucy get?",
"7/12 of an orange"
]
],
"more": [
[
"7 3/10 − 2 2/5",
"4 9/10"
],
[
"5 5/12 − 2 2/3",
"2 3/4"
],
[
"9 1/3 − 4 3/4",
"4 7/12"
],
[
"8 2/5 − 3 5/12",
"4 59/60"
],
[
"7 2/3 − 2 7/10",
"4 29/30"
],
[
"9 1/4 − 4 1/3",
"4 11/12"
],
[
"8 1/3 − 3 1/2",
"4 5/6"
],
[
"4 1/2 − 1 5/6",
"2 2/3"
],
[
"4 1/4 − 1 1/2",
"2 3/4"
],
[
"8 − 1/3",
"7 2/3"
]
]
},
{
"title": "Problems with mixed numbers",
"need": "Your notebook",
"read": [
{
"open": [
"5 − 2/3 = ? Say why."
]
},
"These problems mix adding and taking away. Read each one twice. Ask: what do I know, and what is asked? Then decide what to do first.",
{
"ask": "A lady bought 3 1/3 yards of muslin at one store and 2 1/4 yards at another. After using 1 1/2 yards, how much had she left?",
"then": "First, how much she bought: 3 1/3 + 2 1/4 = 5 + 4/12 + 3/12 = 5 7/12 yards. Then what was left: 5 7/12 − 1 1/2 = 5 7/12 − 1 6/12 = 4 1/12 yards."
},
{
"ex": [
"Step 1: what she had: 3 1/3 + 2 1/4 = 5 7/12 yards",
"Step 2: what was left: 5 7/12 − 1 1/2 = 5 7/12 − 1 6/12 = 4 1/12 yards"
],
"title": "Every step"
},
{
"ask": "A farmer had 1 1/2 bushels of wheat. He gave 1/2 a bushel to one poor man and 1/3 of a bushel to another. How much was left?",
"then": "Given away: 1/2 + 1/3 = 5/6. Left: 1 1/2 − 5/6 = 1 3/6 − 5/6. 3/6 is too small, so 9/6 − 5/6 = 4/6 = 2/3 of a bushel."
},
{
"ask": "Before you work it out, about how much should be left? Is your answer sensible?",
"then": "He started with 1 1/2 and gave away almost 1, so a little under 1 should be left. 2/3 is sensible."
},
{
"mind": "Picture a roll of ribbon 4 1/2 metres long. You cut off 1 3/4 m for one present and 1 1/2 m for another. Is there enough for a third present that needs 1 1/4 m?"
},
{
"break": "Fill a cup 1/2 full of water and pour in 1/3 of a cup more. Is the cup nearly full? How much more would fill it?"
},
{
"notebook": "Write the muslin problem in your own words with a picture, and solve it with every step."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lesson XXXII",
"book": [
9,
10,
11
],
"tell": "Tell Mum how you decided what to do first in the muslin problem.",
"try": [
[
"A lady bought 3 1/3 yards of muslin and 2 1/4 yards more. After using 1 1/2 yards, how much had she left?",
"4 1/12 yards"
],
[
"A farmer had 1 1/2 bushels of wheat. He gave away 1/2 a bushel and 1/3 of a bushel. How much was left?",
"2/3 of a bushel"
],
[
"James had 7/8 of a pound of raisins. He gave his brother 1/2 a pound and his sister 1/4 of a pound. How much had he left?",
"1/8 of a pound"
],
[
"A ribbon is 4 1/2 m long. 1 3/4 m and 1 1/2 m are cut off. How much is left?",
"1 1/4 m"
],
[
"Add 4/5, 7 1/2 and 8 3/4.",
"17 1/20"
]
],
"more": [
[
"A ribbon is 8 3/8 m long. 2 3/5 m and 2 5/12 m are cut off. How much is left?",
"3 43/120 m"
],
[
"A ribbon is 8 1/8 m long. 2 7/8 m and 1 2/5 m are cut off. How much is left?",
"3 17/20 m"
],
[
"A ribbon is 9 1/12 m long. 1 4/5 m and 1 4/5 m are cut off. How much is left?",
"5 29/60 m"
],
[
"A ribbon is 7 1/2 m long. 1 9/10 m and 2 1/10 m are cut off. How much is left?",
"3 1/2 m"
],
[
"Mum bought 4 1/3 kg of flour and then 3 2/5 kg more. She used 1 4/5 kg. How much flour was left?",
"5 14/15 kg"
],
[
"Mum bought 1 1/2 kg of flour and then 4 3/10 kg more. She used 1 5/12 kg. How much flour was left?",
"4 23/60 kg"
],
[
"Mum bought 1 9/10 kg of flour and then 3 1/3 kg more. She used 1 2/3 kg. How much flour was left?",
"3 17/30 kg"
],
[
"Mum bought 2 2/3 kg of flour and then 3 2/3 kg more. She used 2 7/12 kg. How much flour was left?",
"3 3/4 kg"
],
[
"A ribbon is 8 1/2 m long. 1 2/3 m and 1 2/5 m are cut off. How much is left?",
"5 13/30 m"
],
[
"A ribbon is 5 1/2 m long. 2 2/3 m and 2 1/12 m are cut off. How much is left?",
"3/4 m"
],
[
"A ribbon is 7 1/2 m long. 2 4/5 m and 2 2/3 m are cut off. How much is left?",
"2 1/30 m"
],
[
"A ribbon is 5 1/10 m long. 2 4/5 m and 1 7/10 m are cut off. How much is left?",
"3/5 m"
]
]
}
],
"p5fmul": [
{
"title": "Multiplying a fraction by a whole number",
"need": "Paper strips, coloured pencils",
"read": [
{
"open": [
"What is 3 × 5? What does \"3 times\" mean?"
]
},
{
"ray": [
"A mother gave each of her 3 children 1/2 an orange: how many oranges did it take?",
"Solution.—It took 3 times 1/2 an orange, which are 3/2. 3/2 = 1 1/2 oranges."
]
},
{
"fig": "bars",
"bars": 2,
"d": 2,
"shade": 3,
"cap": [
"3 halves = 1 1/2 oranges"
]
},
"3 times 1/2 is 1/2 + 1/2 + 1/2. Three halves are 3/2. The parts stay halves; there are just 3 of them.",
{
"ray": [
"A fraction is multiplied by multiplying the numerator."
]
},
{
"ex": [
"If 1 apple cost 4/5 of a cent, what will 3 apples cost?",
"Step 1: 3 times 4/5 = 12/5   (multiply the numerator)",
"Step 2: 12/5 = 2 2/5",
"They will cost 2 2/5 cents"
],
"title": "Every step"
},
{
"ask": "Why do we not multiply the denominator by 3 as well?",
"then": "The denominator names the parts, fifths. Three times as many fifths are still fifths. Multiplying the denominator would make the parts smaller instead."
},
"Now turn it round: 2/3 × 6. This means 2/3 of 6, which you already know how to find: 1/3 of 6 is 2, so 2/3 of 6 is 4. You get the same answer from 6 × 2/3 = 12/3 = 4.",
{
"ask": "What is 3/4 of 5? (5 does not divide by 4.)",
"then": "1/4 of 5 is 5/4. Then 3/4 of 5 is 3 times 5/4 = 15/4 = 3 3/4. The same as 5 × 3/4 = 15/4."
},
{
"ask": "Think it through: Charles gave 3/4 of a pint of chestnuts to each of his 2 brothers. How many pints did it take?",
"then": "2 times 3/4 = 6/4 = 1 1/2 pints."
},
{
"break": "Do 3 sets of half a star jump: arms up only, then down. How many whole star jumps is that?"
},
{
"notebook": "Draw 3 × 1/2 as strips. Copy the principle: a fraction is multiplied by multiplying the numerator."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lesson XXXIII; Ray's New Practical Arithmetic (1877), Arts. 101, 115",
"book": [
0,
3,
4,
8,
20
],
"tell": "Tell Mum why 3 × 4/5 is 12/5 and not 12/15.",
"try": [
[
"3 × 1/2",
"1 1/2"
],
[
"4 × 2/3",
"2 2/3"
],
[
"2/3 × 6",
"4"
],
[
"What is 3/4 of 5?",
"3 3/4"
],
[
"If 1 apple costs 4/5 of a cent, what will 3 apples cost?",
"2 2/5 cents"
]
],
"more": [
[
"9 × 1/2",
"4 1/2"
],
[
"3 × 4/9",
"1 1/3"
],
[
"4 × 3/7",
"1 5/7"
],
[
"7 × 3/8",
"2 5/8"
],
[
"3 × 5/9",
"1 2/3"
],
[
"What is 3/4 of 9?",
"6 3/4"
],
[
"What is 1/3 of 8?",
"2 2/3"
],
[
"What is 1/4 of 3?",
"3/4"
],
[
"What is 5/6 of 8?",
"6 2/3"
],
[
"9 × 2/3",
"6"
],
[
"9 × 1/5",
"1 4/5"
],
[
"8 × 5/6",
"6 2/3"
]
]
},
{
"title": "Multiplying a mixed number by a whole number",
"need": "Your notebook",
"read": [
{
"open": [
"4 × 2/3 = ? Why does the denominator stay the same?"
]
},
{
"ray": [
"William gave 1 1/2 oranges to each of his 2 sisters: how many oranges did it take?",
"Solution.—1 1/2 = 3/2. It took 2 times 3/2 oranges, which are 6/2 = 3 oranges."
]
},
"That is the first way: change the mixed number to an improper fraction. With bigger numbers it is quicker to multiply the whole number and the fraction separately, and then add.",
{
"ray": [
"How many are 12 times 3 3/4?",
"Solution.—12 times 3 = 36, 12 times 3/4 are 36/4 = 9; 36 + 9 = 45."
]
},
{
"ex": [
"12 × 3 3/4",
"Step 1: 12 × 3 = 36",
"Step 2: 12 × 3/4 = 36/4 = 9",
"Step 3: 36 + 9 = 45"
],
"title": "Every step"
},
{
"ask": "Work 18 3/4 × 8 the second way.",
"then": "8 times 18 is 144. 8 times 3/4 is 24/4 = 6. 144 + 6 = 150."
},
{
"ask": "Why can we multiply the parts separately and then add?",
"then": "3 3/4 is 3 and 3/4. Twelve lots of (3 and 3/4) are twelve lots of 3 and twelve lots of 3/4, just as 12 × 23 is 12 × 20 and 12 × 3."
},
{
"ask": "If a family uses 3 1/4 bags of rice in a month, how many bags do they use in 3 months?",
"then": "3 × 3 = 9 and 3 × 1/4 = 3/4, so 9 3/4 bags."
},
{
"break": "Take 2 1/2 steps, three times over. How many steps is that?"
},
{
"notebook": "Work 12 × 3 3/4 both ways: as an improper fraction, and the second way. Which is quicker?"
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lesson XXXV; Ray's New Practical Arithmetic (1877), Art. 115",
"book": [
15,
18
],
"tell": "Work 12 × 3 3/4 the second way for Mum and tell her why it works.",
"try": [
[
"2 × 1 1/2",
"3"
],
[
"3 × 2 1/2",
"7 1/2"
],
[
"12 × 3 3/4",
"45"
],
[
"8 × 18 3/4",
"150"
],
[
"9 × 10 5/6",
"97 1/2"
]
],
"more": [
[
"7 × 7 1/2",
"52 1/2"
],
[
"11 × 10 5/12",
"114 7/12"
],
[
"2 × 19 1/4",
"38 1/2"
],
[
"8 × 14 1/2",
"116"
],
[
"5 × 4 3/5",
"23"
],
[
"11 × 16 1/2",
"181 1/2"
],
[
"2 × 3 7/12",
"7 1/6"
],
[
"5 × 20 1/2",
"102 1/2"
],
[
"12 × 6 2/3",
"80"
],
[
"12 × 15 1/4",
"183"
],
[
"12 × 18 1/2",
"222"
],
[
"10 × 11 5/12",
"114 1/6"
]
]
},
{
"title": "A fraction of a fraction",
"need": "A sheet of paper, coloured pencils",
"read": [
{
"open": [
"What is 1/2 of 6? What is 1/2 of a half?"
]
},
{
"ray": [
"If you divide an orange into 4 equal parts, and cut each part into 3 equal pieces, what will 1 piece be called?"
]
},
{
"ask": "What is your answer?",
"then": "There are 4 × 3 = 12 pieces in the orange, so each piece is 1/12. One-third of one-fourth is one-twelfth."
},
{
"ray": [
"Mary, having 1/2 an orange, gave her brother 1/2 of what she had: what part of an orange did she give him?",
"Solution.—She gave to her brother 1/2 of 1/2 an orange, which is 1/4 of an orange."
]
},
{
"ray": [
"Thomas has 3/4 of an apple, and wishes to give his brother 1/2 of what he has: what part of the whole apple must he give him?",
"Solution.—He must give him 1/2 of 3/4 of an apple; 1/2 of 1/4 = 1/8; then 1/2 of 3/4 is 3 times 1/8 = 3/8."
]
},
{
"do": "Fold a sheet of paper into 4 columns and shade 3 of them: that is 3/4. Now fold it the other way into 3 rows. Shade 2 rows of the 3/4 in a second colour."
},
{
"fig": "grid",
"cols": 4,
"cs": 3,
"rows": 3,
"rs": 2,
"cap": [
"3/4 of the sheet",
"2/3 of the 3/4: 6 of the 12 small parts = 1/2"
]
},
{
"ray": [
"What are 2/3 of 3/4?",
"Solution.—1/3 of 3/4 is 1/4; then, 2/3 of 3/4 are 2/4 = 1/2."
]
},
{
"ask": "Look at the paper. How many small parts is the whole sheet? How many have both colours?",
"then": "12 small parts in all, and 6 have both colours: 6/12 = 1/2, the same answer as the solution above."
},
{
"ask": "A person owning 3/4 of a ship sold 5/6 of his share. What part of the ship did he sell?",
"then": "1/6 of 3/4 is 3/24 = 1/8; then 5/6 of 3/4 is 5 times 1/8 = 5/8 of the ship."
},
{
"break": "Walk 3/4 of the way across the room, then come back 1/3 of that walk. Where are you now?"
},
{
"notebook": "Draw the folded sheet for 2/3 of 3/4 and write the solution beside it."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lesson XXXVII",
"tell": "Fold a sheet for Mum to show 2/3 of 3/4, and tell her how the paper shows the answer is 1/2.",
"try": [
[
"What is 1/2 of 1/2?",
"1/4"
],
[
"What is 1/3 of 1/4?",
"1/12"
],
[
"What is 1/2 of 3/4?",
"3/8"
],
[
"What are 2/3 of 4/5?",
"8/15"
],
[
"A person owning 3/4 of a ship sold 5/6 of his share. What part of the ship did he sell?",
"5/8"
]
],
"more": [
[
"What is 1/2 of 1/5?",
"1/10"
],
[
"What is 1/6 of 1/3?",
"1/18"
],
[
"What is 1/5 of 1/6?",
"1/30"
],
[
"What is 1/5 of 1/3?",
"1/15"
],
[
"What is 1/2 of 1/4?",
"1/8"
],
[
"What is 1/3 of 1/2?",
"1/6"
],
[
"What is 1/2 of 2/3?",
"1/3"
],
[
"What is 1/6 of 1/2?",
"1/12"
],
[
"What is 1/2 of 1/6?",
"1/12"
],
[
"What is 1/3 of 1/3?",
"1/9"
],
[
"What is 1/5 of 1/5?",
"1/25"
],
[
"What is 2/3 of 2/3?",
"4/9"
]
]
},
{
"title": "The rule for multiplying fractions",
"need": "Your notebook",
"read": [
{
"open": [
"What is 1/2 of 3/4? Say the two steps."
]
},
{
"ray": [
"What will 4/7 of a yard of cloth cost, at 3/5 of a dollar per yard?",
"Solution.—1/7 of a yard will cost 1/7 of 3/5 = 3/35 of a dollar; then, 4/7 of a yard will cost 4 times 3/35 = 12/35 of a dollar."
]
},
{
"ask": "Look at 4/7 × 3/5 = 12/35. Where did the 12 come from? Where did the 35 come from?",
"then": "12 = 4 × 3, the numerators multiplied. 35 = 7 × 5, the denominators multiplied. Taking 1/7 of fifths gives thirty-fifths; taking 4 of them multiplies the numerator."
},
{
"ray": [
"Rule.—1. Multiply together the numerators of the given fractions for the numerator of the product.",
"2. Multiply together the denominators of the given fractions for the denominator of the product."
]
},
"Cancel common factors before multiplying, whenever you can. It keeps the numbers small.",
{
"ex": [
"2/3 × 3/4",
"Step 1: write it as (2 × 3)/(3 × 4)",
"Step 2: cancel the 3 above and below: 2/4",
"Step 3: 2/4 = 1/2"
],
"title": "Every step"
},
{
"ask": "Cancel first, then multiply: 5/6 × 9/10.",
"then": "5 and 10 share 5: they become 1 and 2. 9 and 6 share 3: they become 3 and 2. So 1/2 × 3/2 = 3/4."
},
"Mixed numbers are changed to improper fractions first.",
{
"ray": [
"Multiply 2 1/4 by 3 1/2.",
"Solution.—Reducing 2 1/4 and 3 1/2 to improper fractions, they are 9/4 and 7/2. Multiplying together 9/4 and 7/2, the result is 63/8 = 7 7/8."
]
},
{
"ask": "Before multiplying 2 1/4 × 3 1/2, about how big should the answer be?",
"then": "About 2 × 3 = 6, and a bit more because of the fractions. 7 7/8 is sensible."
},
{
"break": "Make a rectangle with your arms 2 1/4 hand-spans wide. Can you picture 3 1/2 of them stacked up?"
},
{
"notebook": "Copy the rule in a box. Underneath, work 2/3 × 3/4 with cancelling."
}
],
"src": "Ray's New Practical Arithmetic (1877), Art. 115",
"book": [
2,
5,
14,
16
],
"tell": "Tell Mum why 4/7 × 3/5 has 35 as its denominator.",
"try": [
[
"3/4 × 5/7",
"15/28"
],
[
"2/3 × 3/4",
"1/2"
],
[
"5/6 × 9/10",
"3/4"
],
[
"What will 4/7 of a yard of cloth cost at 3/5 of a dollar a yard?",
"12/35 of a dollar"
],
[
"2 1/4 × 3 1/2",
"7 7/8"
]
],
"more": [
[
"1/4 × 1/3",
"1/12"
],
[
"3/4 × 1/2",
"3/8"
],
[
"6/7 × 2/5",
"12/35"
],
[
"2/9 × 1/2",
"1/9"
],
[
"3/4 × 1/6",
"1/8"
],
[
"3/5 × 3/4",
"9/20"
],
[
"4 2/5 × 3 2/3",
"16 2/15"
],
[
"2 2/5 × 1 1/8",
"2 7/10"
],
[
"3 1/2 × 1 2/3",
"5 5/6"
],
[
"2/3 × 4/5",
"8/15"
],
[
"2/9 × 1/4",
"1/18"
],
[
"5/8 × 2/3",
"5/12"
]
]
},
{
"title": "Through one: harder problems",
"need": "Your notebook",
"read": [
{
"open": [
"2/3 of a lemon are worth 6 cents. What is the lemon worth? Say both steps."
]
},
"The hardest fraction problems join two \"through one\" steps together. Take each step slowly and draw the model.",
{
"ray": [
"If you have 8 cents, and 3/4 of your money equals 2/3 of mine, how many cents have I?",
"Solution.—3/4 of 8 cents = 6 cents; then, if 2/3 of my money = 6 cents, 1/3 of my money is 1/2 of 6 cents = 3 cents, and all my money is 3 times 3 cents = 9 cents."
]
},
{
"fig": "model",
"rows": [
{
"name": "Yours",
"n": 4,
"k": 3,
"part": "3/4 = 6 ct",
"unit": "2",
"unitAll": true,
"whole": "8 ct",
"wholeStage": 0
},
{
"name": "Mine",
"n": 3,
"k": 2,
"scale": 1.5,
"part": "2/3 = 6 ct",
"unit": "3",
"unitAll": true,
"whole": "9 ct"
}
],
"cap": [
"3/4 of your 8 cents is 6 cents",
"6 cents is also 2/3 of mine: 1/3 is 3 cents",
"All of mine: 3 × 3 = 9 cents"
],
"note": "The shaded parts are the same length, because they are the same amount: 6 cents."
},
{
"ex": [
"Step 1: find the amount the two parts share: 3/4 of 8 = 6",
"Step 2: through one: 2/3 of mine is 6, so 1/3 is 3",
"Step 3: the whole: 3/3 of mine = 9"
],
"title": "Every step"
},
{
"ray": [
"5/6 of 18 are 3/5 of what number?",
"Solution.—5/6 of 18 = 15; then, 3/5 of some number = 15. 1/5 of the number is 1/3 of 15 = 5, and the number is 5 times 5 = 25."
]
},
{
"ask": "William says to Frank: \"Your age is 15 years, and 4/5 of your age is 3/4 of mine. What is my age?\"",
"then": "4/5 of 15 = 12. Then 3/4 of William's age is 12, so 1/4 is 4, and his age is 4 × 4 = 16 years."
},
{
"ask": "After spending 1/2 and 1/3 of my money, and losing 1/12, I had $8 left. How much had I at first?",
"then": "Spent and lost: 1/2 + 1/3 + 1/12 = 6/12 + 4/12 + 1/12 = 11/12. Left: 1/12, which is $8. So the whole is 12 × $8 = $96."
},
{
"break": "Hold up 6 fingers. Fold down 1/3 of them. How many are still up? That is 2/3 of 6."
},
{
"game": "Make up a \"your money and mine\" problem like this one, using Singapore dollars. Draw its model and give it to Mum."
},
{
"notebook": "Draw the model for \"3/4 of your money equals 2/3 of mine\" and write the three steps beside it."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lessons XXIV, XXXII",
"tell": "Draw the model for the \"your money and mine\" problem for Mum and talk her through the three steps.",
"try": [
[
"If you have 8 cents, and 3/4 of your money equals 2/3 of mine, how many cents have I?",
"9 cents"
],
[
"Frank is 15. 4/5 of his age is 3/4 of William's age. How old is William?",
"16 years"
],
[
"5/6 of 18 are 3/5 of what number?",
"25"
],
[
"6/7 of 14 are 3/8 of what number?",
"32"
],
[
"After spending 1/2 and 1/3 of my money and losing 1/12, I had $8 left. How much had I at first?",
"$96"
]
],
"more": [
[
"3/8 of 40 is 1/3 of what number?",
"45"
],
[
"5/6 of 12 is 2/3 of what number?",
"15"
],
[
"1/5 of 20 is 1/2 of what number?",
"8"
],
[
"5/6 of 36 is 3/4 of what number?",
"40"
],
[
"Siti spent 1/4 of her money on a book and 1/3 on lunch. She had $20 left. How much had she at first?",
"$48"
],
[
"Siti spent 1/2 of her money on a book and 1/8 on lunch. She had $6 left. How much had she at first?",
"$16"
],
[
"Siti spent 1/4 of her money on a book and 1/3 on lunch. She had $10 left. How much had she at first?",
"$24"
],
[
"You have $6. 2/3 of your money equals 2/5 of mine. How much have I?",
"$10"
],
[
"You have $12. 1/3 of your money equals 4/5 of mine. How much have I?",
"$5"
],
[
"1/3 of 3 is 1/2 of what number?",
"2"
],
[
"1/2 of 8 is 1/4 of what number?",
"16"
],
[
"1/4 of 4 is 1/5 of what number?",
"5"
]
]
}
],
"p5pct": [
{
"title": "Per cent means \"out of a hundred\"",
"need": "Squared paper, a pencil",
"read": [
"Per cent comes from the Latin per centum, \"by the hundred\". 25% means 25 out of every 100.",
{
"do": "Draw a 10 × 10 square on squared paper: 100 small squares. Shade 25 of them. What fraction of the square is that? Shade 50, then 10."
},
"A per cent of a number is so many hundredths of it. 7% is 0.07, so 7% of $175 is 175 × 0.07 = $12.25.",
{
"rule": "To find what per cent one number is of another: divide the part by the whole and multiply by 100."
},
{
"ex": [
"9 out of 36 children are absent",
"9 ÷ 36 × 100 = 25%"
],
"title": "A school"
}
],
"src": "Ray's Practical Arithmetic, Arts. 209–211; Ray's New Intellectual Arithmetic, Lesson LXVII",
"tell": "Tell Mum what 25% means, using your hundred-square.",
"try": [
[
"What is 25% as a fraction in its simplest form?",
"1/4"
],
[
"Find 10% of $80.",
"$8"
],
[
"Find 7% of $175.",
"$12.25"
],
[
"2 is what per cent of 5?",
"40%"
],
[
"9 out of 36 children are absent. What per cent is absent?",
"25%"
]
]
}
],
"p5interest": [
{
"title": "Discount, GST and interest",
"need": "A shop receipt that shows GST",
"read": [
"A discount is a per cent taken off a price. GST is a per cent added on. Before you work out either, ask: a per cent of what?",
{
"do": "Look at a real receipt. Find the GST. Work out what per cent it is of the price before tax."
},
"Interest is money paid for the use of money: interest = the principal × the rate × the number of years.",
{
"ex": [
"$300 for 2 years at 6% a year",
"300 × 0.06 = $18 a year",
"$18 × 2 = $36"
],
"title": "Simple interest"
}
],
"src": "Ray's Practical Arithmetic, Arts. 222, 250",
"tell": "Tell Mum the difference between a discount and GST, using a receipt.",
"try": [
[
"A $60 dress is sold at a 20% discount. How much is the discount?",
"$12"
],
[
"A $60 dress is sold at a 20% discount. What is the sale price?",
"$48"
],
[
"Find the interest on $300 for 2 years at 6% a year.",
"$36"
],
[
"A meal costs $50 before 9% GST. How much is the GST?",
"$4.50"
]
]
}
],
"p5rate": [
{
"title": "Rate: how much for each one",
"need": "Two packets of the same food in different sizes",
"read": [
"A rate tells how much of one thing goes with each one of another: $3 per kg, 60 km per hour, 5 pages a day.",
"The simplest way to solve these is to find the amount for one first.",
{
"ex": [
"If 4 hats cost $14, what will 10 hats cost?",
"1 hat costs $14 ÷ 4 = $3.50",
"10 hats cost $35"
],
"title": "Hats"
},
{
"do": "Compare two packets in the kitchen by their price per 100 g. Which is better value?"
}
],
"src": "Ray's Practical Arithmetic, Arts. 201–203",
"tell": "Tell Mum which packet was better value, and how you knew.",
"try": [
[
"If 2 lb of tea cost $4, what will 6 lb cost?",
"$12"
],
[
"If 4 hats cost $14, what will 10 hats cost?",
"$35"
],
[
"A car goes 180 km in 3 hours. How far does it go in 1 hour?",
"60 km"
],
[
"Rice costs $3 per kg. How much do 5 kg cost?",
"$15"
]
]
}
],
"p5tri": [
{
"title": "The area of a triangle",
"need": "Squared paper, scissors, ruler, set square",
"read": [
{
"do": "Draw a parallelogram on squared paper and cut it out. Cut a triangle off one end and fit it on the other end."
},
{
"ask": "What shape do you have now?",
"then": "A rectangle with the same base and the same height. So a parallelogram's area is base × height."
},
{
"do": "Cut another parallelogram along a diagonal. Lay one triangle on the other."
},
{
"ask": "How do the two triangles compare?",
"then": "They are exactly the same, so each is half the parallelogram."
},
{
"rule": "Area of a triangle = 1/2 × base × height. The height is measured square to the base."
}
],
"src": "Hall & Stevens, Ch. XII; Ray's Practical Arithmetic, Art. 313",
"tell": "Show Mum with your paper cut-outs why a triangle is half of base × height.",
"try": [
[
"A triangle has a base of 8 cm and a height of 5 cm. Find its area.",
"20 cm²"
],
[
"A right-angled triangle has sides of 3 cm and 2 cm next to the right angle. Find its area.",
"3 cm²"
],
[
"A triangular field has a side of 120 yards, and the opposite corner is 80 yards from that side. Find its area in square yards.",
"4800"
]
]
}
],
"p5vol": [
{
"title": "Volume: how many cubes?",
"need": "Centimetre cubes, isometric grid paper",
"read": [
{
"do": "Build a cuboid 4 cubes long, 3 wide and 2 high. Count the cubes."
},
"Each cube is 1 cubic centimetre (1 cm³). The volume of your cuboid is 24 cm³. You did not need to count every cube: one layer has 4 × 3 = 12, and there are 2 layers.",
{
"rule": "Volume = length × breadth × height."
},
{
"do": "Draw your cuboid on isometric grid paper."
},
"A box 10 cm each way holds exactly 1 litre of water. So 1 litre = 1000 cm³."
],
"src": "Ray's Practical Arithmetic, Art. 320",
"tell": "Tell Mum how you can find the volume without counting every cube.",
"try": [
[
"A cuboid is 4 cm long, 3 cm wide and 2 cm high. Find its volume.",
"24 cm³"
],
[
"Find the volume of a cube with edges of 5 cm.",
"125 cm³"
],
[
"How many cm³ are in 2 litres?",
"2000"
],
[
"A tank 20 cm by 10 cm is filled with water to 15 cm. How many ml of water is that?",
"3000"
]
]
}
],
"p5angles": [
{
"title": "Angles on a line and at a point",
"need": "Protractor, ruler",
"read": [
{
"do": "Draw a straight line AB and mark a point O on it. Draw a line OC. Measure angle AOC and angle BOC and add them. Try three different positions of OC."
},
{
"ask": "What do you always get?",
"then": "180°, two right angles. Angles on a straight line add up to 180°."
},
{
"do": "Draw several lines out from one point all the way round. Measure every angle and add them."
},
{
"ask": "What is the total?",
"then": "360°."
},
{
"do": "Draw two lines crossing. Measure one angle and work out the other three. Check by measuring."
},
{
"rule": "Angles on a line: 180°. Angles at a point: 360°. Vertically opposite angles are equal."
}
],
"src": "Hall & Stevens, Ch. V",
"tell": "Show Mum the three facts with your drawings.",
"try": [
[
"Two angles lie side by side on a straight line. One is 65°. What is the other?",
"115°"
],
[
"Three angles at a point are 150°, 90° and 70°. What is the fourth?",
"50°"
],
[
"Two lines cross. One angle is 40°. What is the angle opposite it?",
"40°"
]
]
}
],
"p5triangles": [
{
"title": "The angles of a triangle",
"need": "A paper triangle, protractor, ruler",
"read": [
{
"do": "Draw any triangle, measure its three angles and add them. Then tear the three corners off a paper triangle and fit them together at a point."
},
{
"ask": "What do the three corners make?",
"then": "A straight line: 180°. The three angles of every triangle add up to 180°."
},
"Triangles are named by their sides: equilateral (all three sides equal), isosceles (two equal), scalene (none equal). And by their angles: right-angled, obtuse-angled, acute-angled.",
{
"do": "Fold an isosceles triangle in half so the two equal sides meet. What do you notice about the two angles at the base?"
},
{
"rule": "The base angles of an isosceles triangle are equal. Each angle of an equilateral triangle is 60°."
}
],
"src": "Hall & Stevens, Ch. IX–X",
"tell": "Show Mum the torn corners and tell her what they prove.",
"try": [
[
"In a triangle ABC, A = 70° and C = 50°. What is B?",
"60°"
],
[
"A triangle is right-angled at A, and B = 55°. What is C?",
"35°"
],
[
"An isosceles triangle has base angles of 50° each. What is the third angle?",
"80°"
],
[
"What is each angle of an equilateral triangle?",
"60°"
]
]
}
],
"p5quad": [
{
"title": "Parallelogram, rhombus and trapezium",
"need": "Protractor, set squares, ruler",
"read": [
"A parallelogram has both pairs of opposite sides parallel. A rhombus is a parallelogram whose sides are all equal. A trapezium has just one pair of parallel sides.",
{
"do": "Draw a parallelogram with set square and ruler. Measure all four angles."
},
{
"ask": "What do you notice?",
"then": "Opposite angles are equal, and two angles next to each other add up to 180°."
},
{
"do": "Draw a trapezium. Measure the two angles between the parallel sides on one slanting side."
},
{
"rule": "In a parallelogram, opposite angles are equal and neighbouring angles add to 180°. In a trapezium, the two angles between the parallel sides on the same side add to 180°."
}
],
"src": "Hall & Stevens, Ch. XI",
"tell": "Tell Mum how a rhombus, a parallelogram and a trapezium differ.",
"try": [
[
"A parallelogram ABCD has ∠A = 122°. What is ∠B?",
"58°"
],
[
"The same parallelogram: what is ∠C?",
"122°"
],
[
"A rhombus has one angle of 82°. What is the angle next to it?",
"98°"
],
[
"A trapezium has one angle of 70° between the parallel sides. What is the other angle on that slanting side?",
"110°"
]
]
}
],
"frac": [
{
"title": "Halves",
"need": "An apple (Mum cuts it), three paper strips, coloured pencils",
"read": [
{
"open": [
"When we share 6 sweets equally between 2 children, each child gets 3. Equally means each gets the same amount. Today we share one thing, not many."
]
},
{
"story": [
"Two sisters have one apple and both want some. Mum cuts it. One piece is big and one is small. \"That is not fair!\" says the one with the small piece.",
"What must Mum do so that it is fair?"
]
},
{
"ray": [
"A unit is a single thing; as, one apple.",
"If a unit is divided into two equal parts, one of the parts is called one-half."
]
},
"Equal parts are parts of the same size. Two pieces that are not the same size are not halves.",
{
"do": "Take a paper strip. Fold it so that the two ends meet exactly, then open it. Lay one part on top of the other: are they the same size? Colour one part."
},
{
"fig": "bars",
"rows": [
[
2,
1
]
],
"cap": [
"One half of the strip"
]
},
{
"ask": "How many halves make the whole strip?",
"then": "2 halves. One half and one half make one whole."
},
{
"ask": "Mum has 2 apples and cuts each one in half. How many halves are there?",
"then": "4 halves. Each apple gives 2 halves, so 2 apples give 2 times 2 halves."
},
{
"ray": [
"In 1 apple there are 2 halves, and in 2 apples there are 2 times 2 halves, which are 4 halves."
]
},
{
"ask": "How many halves in 3 apples? In 5 apples?",
"then": "In 3 apples there are 3 times 2 halves, which are 6 halves. In 5 apples, 5 times 2 halves, which are 10 halves."
},
{
"mind": "Close your eyes. See a round cake. A knife cuts it straight down the middle. Can you see the two halves? Are they the same size?"
},
{
"break": "Stand up. Turn half way round, so that you face the back of the room. Turn another half. Which way do you face now?"
},
{
"ask": "Think it through: a yard of ribbon costs 2 cents. What does half a yard cost?",
"then": "Half a yard costs half of 2 cents, which is 1 cent."
},
{
"notebook": "Draw a strip cut into halves. Colour one half. Under it write: Two halves make one whole."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lessons XX, XXII",
"tell": "Show Mum with a strip what a half is. Tell her why a big piece and a small piece are not halves.",
"try": [
[
"How many halves make one whole?",
"2"
],
[
"How many halves are in 2 apples?",
"4"
],
[
"How many halves are in 5 apples?",
"10"
],
[
"A yard of ribbon costs 2 cents. What does half a yard cost?",
"1 cent"
],
[
"How many halves are in 4 oranges?",
"8"
]
],
"more": [
[
"How many halves are in 5 pizzas?",
"10"
],
[
"How many halves are in 7 mangoes?",
"14"
],
[
"How many halves are in 8 pies?",
"16"
],
[
"Half of 20",
"10"
],
[
"Half of 8",
"4"
],
[
"An apple costs 4 cents. What does half of it cost?",
"2 cents"
],
[
"A cake costs 12 cents. What does half of it cost?",
"6 cents"
],
[
"A loaf of bread costs 18 cents. What does half of it cost?",
"9 cents"
],
[
"How many halves are in 4 pancakes?",
"8"
],
[
"How many halves are in 6 pizzas?",
"12"
],
[
"How many halves are in 3 mangoes?",
"6"
],
[
"How many halves are in 9 curry puffs?",
"18"
]
]
},
{
"title": "Thirds and fourths",
"need": "Three paper strips, coloured pencils",
"read": [
{
"open": [
"What is one half? How many halves are in 3 apples?"
]
},
"Now we cut a whole into more than two equal parts.",
{
"ray": [
"If a unit is divided into three equal parts, each part is called one-third; two parts are called two-thirds; and three parts, three-thirds, or the whole."
]
},
{
"do": "Fold a strip into three equal parts: roll it into an S shape and press it flat when the ends line up. Open it and colour one part. That is one-third."
},
{
"ray": [
"If a unit is divided into four equal parts, each part is called one-fourth; two parts are called two-fourths; three parts, three-fourths; and four parts, four-fourths, or the whole."
]
},
"We also call a fourth a quarter. A quarter of an hour is 15 minutes, because the hour is cut into four equal parts.",
{
"do": "Fold another strip in half, and then in half again. Open it. How many equal parts are there? Colour one of them."
},
{
"do": "Lay your three strips one above the other: the half, the third and the fourth."
},
{
"fig": "bars",
"rows": [
[
2,
1
],
[
3,
1
],
[
4,
1
]
],
"cap": [
"One half, one third, one fourth"
]
},
{
"ask": "Which coloured part is the biggest? Which is the smallest? Why?",
"then": "The half is the biggest and the fourth is the smallest. The more parts the whole is cut into, the smaller each part is."
},
{
"ask": "Would you rather have one-third of a pizza or one-fourth of the same pizza?",
"then": "One-third. It is cut into fewer parts, so each part is bigger."
},
{
"ask": "How many thirds are in 2 apples?",
"then": "6 thirds. In 1 apple there are 3 thirds, and in 2 apples there are 2 times 3 thirds, which are 6 thirds."
},
{
"break": "Clap three times, and stop after the first clap of each set: \"ONE two three, ONE two three.\" Each ONE is one-third of the claps."
},
{
"ask": "Think it through: an apple is worth 3 cents. What is one-third of the apple worth?",
"then": "One-third of 3 cents, which is 1 cent."
},
{
"notebook": "Draw a strip cut into thirds and one cut into fourths, one under the other. Colour one part of each and label it: one-third, one-fourth."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lessons XX, XXII",
"tell": "Lay your strips out for Mum and tell her why one-fourth is smaller than one-third.",
"try": [
[
"How many thirds make one whole?",
"3"
],
[
"How many thirds are in 2 apples?",
"6"
],
[
"How many fourths are in 3 apples?",
"12"
],
[
"An apple is worth 3 cents. What is one-third of it worth?",
"1 cent"
],
[
"A cake costs 4 dollars. What does one-fourth of the cake cost?",
"$1"
]
],
"more": [
[
"How many thirds are in 4 curry puffs?",
"12"
],
[
"How many thirds are in 2 curry puffs?",
"6"
],
[
"How many thirds are in 6 pies?",
"18"
],
[
"How many fourths are in 3 pancakes?",
"12"
],
[
"How many fourths are in 4 pancakes?",
"16"
],
[
"How many fourths are in 2 pies?",
"8"
],
[
"A pineapple costs 15 cents. What does one-third of it cost?",
"5 cents"
],
[
"A watermelon costs 6 cents. What does one-third of it cost?",
"2 cents"
],
[
"A pineapple costs 20 cents. What does one-fourth of it cost?",
"5 cents"
],
[
"A watermelon costs 8 cents. What does one-fourth of it cost?",
"2 cents"
]
]
},
{
"title": "Writing a fraction",
"need": "Squared paper, a ruler, coloured pencils",
"read": [
{
"open": [
"Say the names: a whole cut into 2 equal parts gives halves; into 3, thirds; into 4, fourths. What comes next?"
]
},
"After fourths come fifths, sixths, sevenths, eighths, ninths, tenths, elevenths and twelfths. A whole cut into 10 equal parts is cut into tenths.",
{
"ray": [
"A fraction is one or more equal parts of a unit."
]
},
"So far we have written fractions in words. There is a short way to write them, with two numbers and a line between them. Two-thirds is written 2/3 (in your book the 2 sits on top of the 3).",
{
"ray": [
"The lower number shows the number of parts into which the unit is divided; it is called the denominator.",
"The upper number shows how many parts of the unit are taken; it is called the numerator."
]
},
{
"ex": [
"two-thirds → 2/3",
"the 3 below: the whole is cut into 3 equal parts",
"the 2 above: 2 of the parts are taken"
],
"title": "Reading 2/3"
},
{
"do": "On squared paper, draw a strip 10 squares long. Mark it into 5 equal parts of 2 squares each. Colour 2 parts. Write the fraction under it."
},
{
"fig": "bars",
"rows": [
[
3,
2
],
[
4,
3
],
[
5,
2
]
],
"cap": [
"Two-thirds, three-fourths, two-fifths"
]
},
{
"ask": "In 3/4, what does the 4 tell you? What does the 3 tell you?",
"then": "The 4 tells you the whole is cut into 4 equal parts, fourths. The 3 tells you that 3 of them are taken."
},
{
"ask": "Put these in order, biggest first: 1/2, 1/12, 1/6.",
"then": "1/2, 1/6, 1/12. When the numerators are both 1, the bigger the denominator, the smaller the part, because the whole is cut into more parts."
},
{
"ask": "What is 3/3 of a strip? What is 8/8?",
"then": "The whole strip, both times. When every part is taken, you have the whole."
},
{
"break": "Stand up. Take 3 big steps and 1 small step. What fraction of your steps were big?"
},
{
"notebook": "Write 3/5 big. Draw an arrow to the 5 and write \"denominator: names the parts, fifths\". Draw an arrow to the 3 and write \"numerator: numbers the parts taken\"."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lessons XX, XXI",
"tell": "Write a fraction for Mum and tell her what the numerator and the denominator each mean.",
"try": [
[
"Write two-fifths as a fraction.",
"2/5"
],
[
"Write seven-tenths as a fraction.",
"7/10"
],
[
"In 5/8, into how many equal parts is the whole cut?",
"8"
],
[
"Which is bigger: 1/7 or 1/9? Type the bigger one.",
"1/7"
],
[
"How many sixths make one whole?",
"6"
]
],
"more": [
[
"In 8/12, how many of the parts are taken?",
"8"
],
[
"Write five-ninths as a fraction.",
"5/9"
],
[
"Write eight-ninths as a fraction.",
"8/9"
],
[
"Write nine-elevenths as a fraction.",
"9/11"
],
[
"In 2/5, into how many equal parts is the whole cut?",
"5"
],
[
"In 1/7, into how many equal parts is the whole cut?",
"7"
],
[
"Which is bigger: 1/10 or 1/3? Type the bigger one.",
"1/3"
],
[
"Which is bigger: 1/11 or 1/8? Type the bigger one.",
"1/8"
],
[
"Which is bigger: 1/9 or 1/4? Type the bigger one.",
"1/4"
],
[
"How many twelfths make one whole?",
"12"
]
]
},
{
"title": "Which fraction is bigger?",
"need": "Two paper strips, coloured pencils",
"read": [
{
"open": [
"In 3/8, which number is the denominator? What does it tell you?"
]
},
"Here are 3/8 and 5/8. The denominators are the same, so both are eighths: the parts are the same size. So we only need to ask: which has more parts?",
{
"fig": "bars",
"rows": [
[
8,
3
],
[
8,
5
]
],
"cap": [
"Three-eighths and five-eighths"
]
},
{
"ask": "Which is bigger, 3/8 or 5/8?",
"then": "5/8. Both are eighths, and 5 eighths are more than 3 eighths, just as 5 cents are more than 3 cents."
},
{
"ask": "Put these in order, smallest first: 4/9, 7/9, 2/9.",
"then": "2/9, 4/9, 7/9. They are all ninths, so look at the numerators."
},
{
"ask": "How many more eighths does 5/8 need to make a whole?",
"then": "3 more eighths. 8 eighths make a whole, and 8 − 5 = 3."
},
{
"do": "Fold a strip into 8 equal parts (in half three times). Colour 5 parts. Count the parts left white."
},
{
"ask": "Think it through: a melon is worth 8 cents. What are 3/4 of the melon worth?",
"then": "One-fourth of the melon is worth one-fourth of 8 cents, which is 2 cents. Then 3/4 are worth 3 times 2 cents, which are 6 cents."
},
{
"fig": "model",
"rows": [
{
"name": "Melon",
"n": 4,
"k": 3,
"part": "3/4",
"partEnd": "6 cents",
"unit": "2 ct",
"unitAll": true,
"whole": "8 cents",
"wholeStage": 0
}
],
"cap": [
"The melon is worth 8 cents",
"One-fourth is worth 2 cents",
"Three-fourths: 3 times 2 cents = 6 cents"
]
},
{
"break": "Do 5 star jumps, then 3. Which set was bigger? Now say it as eighths: 5/8 of 8 jumps and 3/8 of 8 jumps."
},
{
"notebook": "Draw two strips cut into sixths. Colour 2/6 of one and 5/6 of the other. Write which is bigger, and why."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lesson XXII; Ray's New Practical Arithmetic (1877), Art. 110",
"tell": "Tell Mum how you know 5/8 is bigger than 3/8 without drawing anything.",
"try": [
[
"Which is bigger: 3/8 or 5/8? Type the bigger one.",
"5/8"
],
[
"Which is the smallest: 4/9, 7/9 or 2/9?",
"2/9"
],
[
"Which is bigger: 7/12 or 11/12?",
"11/12"
],
[
"A melon is worth 8 cents. What are 3/4 of it worth?",
"6 cents"
],
[
"How many more fifths does 3/5 need to make a whole?",
"2"
]
],
"more": [
[
"Which is bigger: 8/9 or 7/9? Type the bigger one.",
"8/9"
],
[
"Which is bigger: 7/11 or 4/11? Type the bigger one.",
"7/11"
],
[
"Which is the smallest: 5/9, 1/9 or 7/9?",
"1/9"
],
[
"Which is the smallest: 6/7, 5/7 or 4/7?",
"4/7"
],
[
"How many more twelfths does 8/12 need to make a whole?",
"4"
],
[
"How many more ninths does 4/9 need to make a whole?",
"5"
],
[
"How many more eighths does 6/8 need to make a whole?",
"2"
],
[
"A watermelon is worth 20 cents. What are 3/4 of it worth?",
"15 cents"
],
[
"A loaf of bread is worth 12 cents. What are 3/4 of it worth?",
"9 cents"
],
[
"Which is bigger: 3/5 or 2/5? Type the bigger one.",
"3/5"
],
[
"Which is bigger: 8/9 or 2/9? Type the bigger one.",
"8/9"
],
[
"Which is the smallest: 8/9, 1/9 or 6/9?",
"1/9"
]
]
},
{
"title": "Adding fractions",
"need": "A paper strip, two coloured pencils",
"read": [
{
"open": [
"Which is bigger, 2/7 or 5/7? How do you know?"
]
},
{
"do": "Fold a strip into 8 equal parts. Colour 3 parts red, then 2 more parts blue."
},
{
"fig": "bars",
"rows": [
[
8,
3
],
[
8,
2
],
[
8,
5
]
],
"cap": [
"3 eighths and 2 eighths make 5 eighths"
]
},
{
"ask": "How many eighths are coloured altogether?",
"then": "5 eighths: 3/8 + 2/8 = 5/8."
},
"The parts are all eighths, so they are all the same size. We add them just as we add cents.",
{
"ray": [
"Since the denominators are the same, the numerators express parts of the same size; therefore, add 1 fifth, 2 fifths, and 3 fifths, as you would add 1 cent, 2 cents, and 3 cents."
]
},
{
"ex": [
"3/8 + 2/8",
"3 eighths and 2 eighths are 5 eighths",
"= 5/8"
],
"title": "Every step"
},
{
"ask": "Why don't we add the 8s as well, to make 16?",
"then": "Because the 8 only names the parts. Eighths added to eighths are still eighths. Sixteenths would be much smaller parts."
},
{
"ask": "2/5 + 3/5 = ?",
"then": "5/5, which is one whole."
},
{
"mind": "Picture a chocolate bar with 10 squares. You eat 3 squares and your sister eats 4. What fraction of the bar have you eaten together?"
},
{
"break": "Hop on one foot 2 times, then 3 more times. 2 hops and 3 hops are 5 hops; 2 fifths and 3 fifths are 5 fifths."
},
{
"notebook": "Draw a strip in sixths and show 1/6 + 4/6 in two colours. Write the sum under it."
}
],
"src": "Ray's New Practical Arithmetic (1877), Art. 110",
"tell": "Tell Mum why 3/8 + 2/8 is 5/8 and not 5/16.",
"try": [
[
"3/8 + 2/8",
"5/8"
],
[
"1/5 + 2/5",
"3/5"
],
[
"4/10 + 5/10",
"9/10"
],
[
"2/7 + 5/7",
"1"
],
[
"A cake is cut into 6 equal pieces. You eat 2 pieces and your sister eats 3. What fraction of the cake did you eat together?",
"5/6"
]
],
"more": [
[
"2/7 + 1/7",
"3/7"
],
[
"4/7 + 1/7",
"5/7"
],
[
"4/5 + 1/5",
"1"
],
[
"1/9 + 1/9",
"2/9"
],
[
"1/4 + 3/4",
"1"
],
[
"3/5 + 1/5",
"4/5"
],
[
"1/5 + 3/5",
"4/5"
],
[
"1/6 + 5/6",
"1"
],
[
"A cake is cut into 8 equal pieces. You eat 3 and your sister eats 5. What fraction of the cake did you eat together?",
"1"
],
[
"A cake is cut into 5 equal pieces. You eat 2 and your sister eats 2. What fraction of the cake did you eat together?",
"4/5"
]
]
},
{
"title": "Taking away fractions",
"need": "A paper strip, coloured pencils",
"read": [
{
"open": [
"What is 3/8 + 2/8? Why do we not add the denominators?"
]
},
{
"ray": [
"Since the denominators are the same, the numerators express parts of the same size; therefore, subtract 2 sevenths from 5 sevenths as you would subtract 2 cents from 5 cents; the remainder, in one case, being 3 sevenths, in the other 3 cents."
]
},
{
"ex": [
"5/7 − 2/7",
"5 sevenths take away 2 sevenths leaves 3 sevenths",
"= 3/7"
],
"title": "Every step"
},
"Now take a fraction away from a whole. A whole cake cut into 8 equal pieces is 8 eighths. If 3 pieces are eaten, 5 eighths are left.",
{
"do": "Fold a strip into 8 parts. Colour all of it lightly: that is 8/8, the whole. Now cross out 3 parts."
},
{
"fig": "bars",
"rows": [
[
8,
8
],
[
8,
5
]
],
"cap": [
"1 whole = 8/8; take away 3/8, and 5/8 are left"
]
},
{
"ex": [
"1 − 3/8",
"1 whole = 8/8",
"8/8 − 3/8 = 5/8"
],
"title": "Every step"
},
{
"ask": "1 − 2/5 = ?",
"then": "1 whole is 5/5. 5/5 − 2/5 = 3/5."
},
{
"ask": "Check 1 − 2/5 = 3/5 by adding back.",
"then": "3/5 + 2/5 = 5/5 = 1. Adding the part you took away should give back what you started with."
},
{
"break": "Stand up and take 7 steps. Walk back 3 of them. How many of your 7 steps are you from where you started?"
},
{
"notebook": "Draw a pizza cut into 6 equal slices. Cross out 2 slices. Write 1 − 2/6 = 4/6 under it."
}
],
"src": "Ray's New Practical Arithmetic (1877), Art. 113",
"tell": "Tell Mum how you find what is left when 3/8 is taken from a whole.",
"try": [
[
"5/7 − 2/7",
"3/7"
],
[
"9/10 − 2/10",
"7/10"
],
[
"1 − 3/8",
"5/8"
],
[
"1 − 2/5",
"3/5"
],
[
"A cake is cut into 8 equal pieces. You eat 3 pieces. What fraction of the cake is left?",
"5/8"
]
],
"more": [
[
"5/7 − 4/7",
"1/7"
],
[
"5/7 − 1/7",
"4/7"
],
[
"2/5 − 1/5",
"1/5"
],
[
"7/11 − 6/11",
"1/11"
],
[
"5/9 − 4/9",
"1/9"
],
[
"2/7 − 1/7",
"1/7"
],
[
"4/5 − 3/5",
"1/5"
],
[
"10/11 − 6/11",
"4/11"
],
[
"1 − 4/5",
"1/5"
],
[
"1 − 5/11",
"6/11"
],
[
"1 − 5/9",
"4/9"
]
]
}
],
"p3equiv": [
{
"title": "Same amount, different names",
"need": "Three paper strips, coloured pencils",
"read": [
{
"open": [
"Last year you learnt that 3/8 + 2/8 = 5/8, because the parts are all eighths. What does the denominator tell you?"
]
},
{
"do": "Fold a strip in half and colour one half. Now fold it in half again, with the colour inside, and open it. Count the parts."
},
{
"fig": "bars",
"bars": 1,
"d": 2,
"shade": 1,
"sub": 2,
"cap": [
"One half of the strip is coloured",
"Fold again: the same colour covers 2 fourths"
]
},
{
"ask": "Into how many parts is the strip cut now? How many are coloured? Did the coloured amount change?",
"then": "The strip is now cut into 4 parts, fourths, and 2 of them are coloured. The coloured amount did not change at all. So 1/2 = 2/4."
},
{
"do": "Fold the same strip once more and open it. How many parts now, and how many coloured?"
},
{
"ask": "What do you find?",
"then": "8 parts, eighths, with 4 coloured. 1/2 = 2/4 = 4/8. They are different names for the same amount."
},
"Fractions that are equal in value are called equivalent fractions.",
"Here is how to find, without folding, how many fourths are in one half.",
{
"ray": [
"Reduce 1/2 to fourths.",
"Solution.—In 1 there are four-fourths; then, in 1/2 there is 1/2 of 4 fourths = 2 fourths."
]
},
{
"ask": "How many sixths are in 1/2?",
"then": "In 1 there are 6 sixths; then in 1/2 there is 1/2 of 6 sixths = 3 sixths. 1/2 = 3/6."
},
{
"ask": "How many sixths are in 1/3? And in 2/3?",
"then": "In 1 there are 6 sixths, so in 1/3 there is 1/3 of 6 sixths = 2 sixths. Then 2/3 is 2 times 2 sixths = 4 sixths."
},
{
"ex": [
"2/3 in sixths",
"Step 1: 1 = 6/6",
"Step 2: 1/3 = 1/3 of 6 sixths = 2/6",
"Step 3: 2/3 = 2 times 2/6 = 4/6"
],
"title": "Every step"
},
{
"mind": "Picture a chocolate bar in 2 big pieces. Now see each big piece snap into 3 small squares. How many small squares are in one big piece?"
},
{
"break": "Stand up. Turn a half turn. Now do the same thing in quarter turns. How many quarter turns make a half turn?"
},
{
"notebook": "Draw three strips the same length, one under the other: halves, fourths, eighths. Colour 1/2, 2/4 and 4/8. Write 1/2 = 2/4 = 4/8."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lesson XXVIII",
"book": [
1
],
"tell": "Fold a strip for Mum and show her why 1/2 and 2/4 are the same amount.",
"try": [
[
"1/2 = ?/4. Type the missing number.",
"2"
],
[
"1/2 = ?/10. Type the missing number.",
"5"
],
[
"1/3 = ?/6. Type the missing number.",
"2"
],
[
"2/3 = ?/9. Type the missing number.",
"6"
],
[
"Write 3/4 as eighths.",
"6/8"
]
],
"more": [
[
"1/3 = ?/9. Type the missing number.",
"3"
],
[
"3/5 = ?/15. Type the missing number.",
"9"
],
[
"4/5 = ?/15. Type the missing number.",
"12"
],
[
"4/5 = ?/10. Type the missing number.",
"8"
],
[
"2/3 = ?/12. Type the missing number.",
"8"
],
[
"Write 1/2 as fourths.",
"2/4"
],
[
"2/3 = ?/6. Type the missing number.",
"4"
],
[
"1/4 = ?/16. Type the missing number.",
"4"
],
[
"1/2 = ?/6. Type the missing number.",
"3"
],
[
"3/5 = ?/10. Type the missing number.",
"6"
],
[
"Write 2/5 as tenths.",
"4/10"
],
[
"Write 3/5 as tenths.",
"6/10"
]
]
},
{
"title": "Why multiplying both terms works",
"need": "Two paper strips, coloured pencils",
"read": [
{
"open": [
"How many sixths are in 2/3? Say each step."
]
},
{
"do": "Fold a strip into thirds and colour 2 thirds. Now fold the whole strip again so that every third is cut into 3 equal pieces."
},
{
"fig": "bars",
"bars": 1,
"d": 3,
"shade": 2,
"sub": 3,
"cap": [
"2/3 of the strip",
"Every third cut into 3: the colour covers 6/9"
]
},
{
"ask": "What happened to the number of coloured parts? What happened to the size of each part?",
"then": "There are 3 times as many coloured parts (6 instead of 2), but each part is only one-third as big. So the amount is the same: 2/3 = 6/9."
},
"Both terms were multiplied by 3: the numerator 2 became 6, and the denominator 3 became 9.",
{
"ray": [
"Multiplying both terms of a fraction by the same number does not change its value."
]
},
{
"rule": "To change a fraction to an equivalent fraction, multiply the numerator and the denominator by the same number."
},
"Here is how to choose the number.",
{
"ray": [
"Reduce 4/5 to thirtieths.",
"Solution.—30 divided by 5 is 6. Multiplying both terms of 4/5 by 6, the result is 24/30."
]
},
{
"ex": [
"3/4 = ?/12",
"Step 1: 12 ÷ 4 = 3   (each fourth must be cut into 3)",
"Step 2: 3 × 3 = 9   (multiply the numerator by the same number)",
"So 3/4 = 9/12"
],
"title": "Every step"
},
"Sometimes you are given the numerator instead.",
{
"ex": [
"2/3 = 8/?",
"Step 1: 8 ÷ 2 = 4   (the numerator was multiplied by 4)",
"Step 2: 3 × 4 = 12   (so the denominator must be too)",
"So 2/3 = 8/12"
],
"title": "Every step"
},
{
"ask": "A friend says 2/3 = 4/5, because she added 2 to both terms. Is she right?",
"then": "No. Adding the same number to both terms changes the value. Only multiplying (or dividing) both terms by the same number keeps it. 2/3 = 4/6, not 4/5."
},
{
"break": "Clap 2 claps for every 1 stamp. If you stamp 3 times, how many claps? If you stamp 5 times? The claps always stay double the stamps."
},
{
"notebook": "Copy the rule in a box. Under it, draw your strip of 2/3 cut into ninths and write 2/3 = 6/9."
}
],
"src": "Ray's New Practical Arithmetic (1877), Arts. 101, 106",
"book": [
2,
3,
0
],
"tell": "Tell Mum why 2/3 and 6/9 are equal, using the words \"three times as many\" and \"one-third as big\".",
"try": [
[
"3/4 = ?/12. Type the missing number.",
"9"
],
[
"2/5 = ?/10. Type the missing number.",
"4"
],
[
"2/3 = 6/?. Type the missing number.",
"9"
],
[
"5/6 = ?/12. Type the missing number.",
"10"
],
[
"3/5 = 9/?. Type the missing number.",
"15"
]
],
"more": [
[
"3/8 = 6/?. Type the missing number.",
"16"
],
[
"4/5 = ?/25. Type the missing number.",
"20"
],
[
"1/3 = ?/6. Type the missing number.",
"2"
],
[
"7/8 = 28/?. Type the missing number.",
"32"
],
[
"1/5 = ?/15. Type the missing number.",
"3"
],
[
"5/6 = 20/?. Type the missing number.",
"24"
],
[
"6/7 = ?/28. Type the missing number.",
"24"
],
[
"1/3 = 2/?. Type the missing number.",
"6"
],
[
"1/3 = ?/12. Type the missing number.",
"4"
],
[
"6/7 = ?/21. Type the missing number.",
"18"
],
[
"4/7 = ?/21. Type the missing number.",
"12"
],
[
"1/3 = 4/?. Type the missing number.",
"12"
]
]
},
{
"title": "Simplest form",
"need": "A paper strip, coloured pencils, a times-table chart if you like",
"read": [
{
"open": [
"3/4 = ?/12. What do you multiply by, and why?"
]
},
"Multiplying both terms gives smaller parts. Dividing both terms does the opposite: bigger parts, and fewer of them.",
{
"do": "Fold a strip into 8 equal parts. Colour 6 of them. Now put the parts together in pairs."
},
{
"fig": "bars",
"bars": 1,
"d": 8,
"shade": 6,
"group": 2,
"cap": [
"6/8 of the strip, in pairs: 3 pairs out of 4, or 3/4"
]
},
{
"ask": "How many pairs are in the whole strip? How many pairs are coloured?",
"then": "4 pairs in the whole strip, and 3 of them coloured. So 6/8 = 3/4. Both terms were divided by 2."
},
{
"ray": [
"Dividing both terms of a fraction by the same number does not change its value."
]
},
"When the numerator and the denominator cannot both be divided by any number bigger than 1, the fraction is in its simplest form. It is also called its lowest terms.",
{
"ray": [
"A fraction is in its lowest terms when no number greater than 1 will divide both terms."
]
},
"To find a number that divides both terms, use your times tables: look for a table that has both numbers in it.",
{
"ex": [
"8/12",
"Both 8 and 12 are in the 2 times table: divide both by 2 → 4/6",
"Both 4 and 6 are in the 2 times table: divide both by 2 → 2/3",
"No number bigger than 1 divides both 2 and 3: 2/3 is in its simplest form"
],
"title": "Every step"
},
{
"ask": "Could you have done 8/12 in one step?",
"then": "Yes. Both 8 and 12 are in the 4 times table. 8 ÷ 4 = 2 and 12 ÷ 4 = 3, so 8/12 = 2/3 at once. Either way gives the same answer."
},
{
"ray": [
"Divide both terms of the given fraction by any common factor.",
"Divide the resulting fraction in the same manner.",
"So continue to divide until a fraction is obtained whose terms are prime to each other."
]
},
"Prime to each other means that no number but 1 divides both.",
{
"ask": "Think it through: an apple costs 2 cents. What part of the apple costs 1 cent?",
"then": "1 cent is half of 2 cents, so 1 cent buys 1/2 of the apple."
},
{
"break": "Make 12 claps in groups of 4. How many groups? Now 8 claps in groups of 4. 8/12 is 2 groups out of 3."
},
{
"notebook": "Write 6/8 = 3/4 and 8/12 = 2/3, and copy the sentence about lowest terms."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lesson XXVII; Ray's New Practical Arithmetic (1877), Arts. 101, 107",
"book": [
11,
9,
14
],
"tell": "Show Mum, step by step, how you put 8/12 in its simplest form, and how you know when to stop.",
"try": [
[
"Write 2/6 in its simplest form.",
"1/3"
],
[
"Write 6/8 in its simplest form.",
"3/4"
],
[
"Write 8/12 in its simplest form.",
"2/3"
],
[
"Write 10/12 in its simplest form.",
"5/6"
],
[
"Write 4/10 in its simplest form.",
"2/5"
]
],
"more": [
[
"Write 12/20 in its simplest form.",
"3/5"
],
[
"Write 6/10 in its simplest form.",
"3/5"
],
[
"Write 12/15 in its simplest form.",
"4/5"
],
[
"Write 4/24 in its simplest form.",
"1/6"
],
[
"Write 16/20 in its simplest form.",
"4/5"
],
[
"Write 6/9 in its simplest form.",
"2/3"
],
[
"Write 9/15 in its simplest form.",
"3/5"
],
[
"Write 4/16 in its simplest form.",
"1/4"
],
[
"Write 3/12 in its simplest form.",
"1/4"
],
[
"Write 8/10 in its simplest form.",
"4/5"
],
[
"Write 20/24 in its simplest form.",
"5/6"
],
[
"Write 12/16 in its simplest form.",
"3/4"
]
]
},
{
"title": "Comparing fractions",
"need": "Paper strips, coloured pencils",
"read": [
{
"open": [
"Put 8/12 in its simplest form. How do you know when to stop?"
]
},
"When the denominators are the same, the fraction with the bigger numerator is bigger. But which is bigger, 3/4 or 5/8? The parts are not the same size, so you cannot just compare 3 and 5.",
{
"ask": "How can you make the parts the same size?",
"then": "Change 3/4 to eighths. Each fourth is 2 eighths, so 3/4 = 6/8. Now compare 6/8 with 5/8: 6/8 is bigger, so 3/4 is bigger than 5/8."
},
{
"fig": "bars",
"rows": [
[
4,
3
],
[
8,
6
],
[
8,
5
]
],
"cap": [
"3/4 = 6/8, which is more than 5/8"
]
},
{
"ray": [
"When two or more fractions have the same denominators, they are said to have a common denominator."
]
},
{
"rule": "To compare fractions, change them to a common denominator, then compare the numerators."
},
{
"ex": [
"Which is bigger, 2/3 or 3/4?",
"Step 1: multiply the denominators: 3 × 4 = 12, a common denominator",
"Step 2: 2/3 = 8/12 and 3/4 = 9/12",
"Step 3: 9/12 is more than 8/12, so 3/4 is bigger"
],
"title": "Every step"
},
"There is one more case you can see straight away. When the numerators are the same, the fraction with the smaller denominator is bigger, because its parts are bigger.",
{
"ask": "Which is bigger, 2/3 or 2/5?",
"then": "2/3. Both have 2 parts, but thirds are bigger than fifths."
},
{
"ask": "Put in order, smallest first: 1/2, 3/8, 5/12.",
"then": "A common denominator for 2, 8 and 12 is 24. 1/2 = 12/24, 3/8 = 9/24, 5/12 = 10/24. So the order is 3/8, 5/12, 1/2."
},
{
"mind": "Picture two cakes the same size. One is cut into 4 and you get 3 pieces. The other is cut into 8 and you get 5 pieces. Which plate has more cake?"
},
{
"break": "Walk 3/4 of the way across the room and stop. Now walk back to the start, and go only 5/8 of the way. Which time did you go further?"
},
{
"notebook": "Draw 3/4 and 5/8 as two strips of the same length, one under the other. Write which is bigger, and show the common denominator."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lesson XXIX",
"book": [
17,
18
],
"tell": "Tell Mum how you decided which is bigger, 2/3 or 3/4.",
"try": [
[
"Which is bigger: 3/4 or 5/8? Type the bigger one.",
"3/4"
],
[
"Which is bigger: 2/3 or 2/5? Type the bigger one.",
"2/3"
],
[
"Which is bigger: 5/6 or 7/12? Type the bigger one.",
"5/6"
],
[
"Which is bigger: 2/3 or 3/4? Type the bigger one.",
"3/4"
],
[
"Which is the smallest: 1/2, 3/8 or 5/12?",
"3/8"
]
],
"more": [
[
"Which is bigger: 3/5 or 5/6? Type the bigger one.",
"5/6"
],
[
"Which is bigger: 1/12 or 1/2? Type the bigger one.",
"1/2"
],
[
"Which is bigger: 1/8 or 3/10? Type the bigger one.",
"3/10"
],
[
"Which is bigger: 1/5 or 7/10? Type the bigger one.",
"7/10"
],
[
"Which is bigger: 3/10 or 1/3? Type the bigger one.",
"1/3"
],
[
"Which is bigger: 5/8 or 2/3? Type the bigger one.",
"2/3"
],
[
"Which is bigger: 1/4 or 1/2? Type the bigger one.",
"1/2"
],
[
"Which is bigger: 7/10 or 1/3? Type the bigger one.",
"7/10"
],
[
"Which is bigger: 3/4 or 7/8? Type the bigger one.",
"7/8"
],
[
"Which is bigger: 1/2 or 3/5? Type the bigger one.",
"3/5"
],
[
"Which is bigger: 1/6 or 1/4? Type the bigger one.",
"1/4"
],
[
"Which is bigger: 2/3 or 4/5? Type the bigger one.",
"4/5"
]
]
},
{
"title": "Adding and taking away related fractions",
"need": "Paper strips, coloured pencils",
"read": [
{
"open": [
"Which is bigger, 3/4 or 5/8? How did you find out?"
]
},
"In 1/2 + 1/4 the parts are not the same size. Halves and fourths cannot be counted together until they have the same name.",
{
"ray": [
"Since the denominators are different, the numerators do not express parts of the same size; therefore, the fractions can not be added till they are reduced to a common denominator."
]
},
{
"ray": [
"James divided a melon, giving to his sister 1/2, and to his brother 1/4: what part did he give away?",
"Solution.—He gave away 1/2 + 1/4. 1/2 = 2/4; 2/4 + 1/4 = 3/4 of a melon."
]
},
{
"fig": "bars",
"rows": [
[
2,
1
],
[
4,
1
],
[
4,
3
]
],
"cap": [
"1/2 + 1/4 = 2/4 + 1/4 = 3/4"
]
},
"1/2 and 1/4 are related fractions: 4 is a multiple of 2, so the halves can be changed into fourths.",
{
"ex": [
"1/3 + 1/6",
"Step 1: 1/3 = 2/6   (each third is 2 sixths)",
"Step 2: 2/6 + 1/6 = 3/6",
"Step 3: 3/6 = 1/2   (simplest form)"
],
"title": "Every step"
},
"Taking away works the same way: change to the same denominator first.",
{
"ex": [
"3/4 − 1/8",
"Step 1: 3/4 = 6/8",
"Step 2: 6/8 − 1/8 = 5/8"
],
"title": "Every step"
},
{
"ask": "Mary gets 1/2 of an apple and Jane gets 1/4. How much more does Mary get than Jane?",
"then": "1/2 = 2/4, and 2/4 − 1/4 = 1/4. Mary gets 1/4 of an apple more."
},
{
"ask": "Think it through: a farmer sows 1/2 of a field with rye, 1/6 with barley, and the rest with oats. How much is sown with oats?",
"then": "Rye and barley: 1/2 + 1/6 = 3/6 + 1/6 = 4/6. The whole field is 6/6, so oats take 6/6 − 4/6 = 2/6 = 1/3 of the field."
},
{
"fig": "model",
"rows": [
{
"name": "Field",
"n": 6,
"k": 4,
"part": "rye 3/6 + barley 1/6",
"whole": "6/6",
"wholeStage": 0
}
],
"cap": [
"Rye and barley together: 4/6 of the field",
"Oats: the 2/6 left, which is 1/3"
]
},
{
"break": "Stand up and do 1/2 of 8 star jumps, then 1/4 of 8. How many is that out of 8?"
},
{
"notebook": "Write the melon problem and its solution, and draw the strips beside it."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lessons XXX, XXXI, XXXII; Ray's New Practical Arithmetic (1877), Art. 111",
"tell": "Tell Mum why you cannot add 1/2 and 1/4 by adding the tops and the bottoms, and what you do instead.",
"try": [
[
"1/2 + 1/4",
"3/4"
],
[
"1/3 + 1/6",
"1/2"
],
[
"3/4 − 1/8",
"5/8"
],
[
"1/2 − 1/10",
"2/5"
],
[
"A farmer sows 1/2 of a field with rye, 1/6 with barley, and the rest with oats. What part is sown with oats?",
"1/3"
],
[
"I give Mary 1/2, Jane 1/4 and William 1/8 of an orange. How much do I give to all?",
"7/8 of an orange"
]
],
"more": [
[
"2/3 + 2/9",
"8/9"
],
[
"1/2 − 1/6",
"1/3"
],
[
"1/2 + 1/6",
"2/3"
],
[
"1/2 − 1/4",
"1/4"
],
[
"1/3 − 1/9",
"2/9"
],
[
"1/3 + 5/9",
"8/9"
],
[
"3/5 − 3/10",
"3/10"
],
[
"2/3 − 1/12",
"7/12"
],
[
"1/2 − 1/8",
"3/8"
],
[
"1/4 + 1/8",
"3/8"
],
[
"2/3 − 2/9",
"4/9"
],
[
"2/3 − 5/12",
"1/4"
]
]
}
],
"p4mixed": [
{
"title": "More than one whole",
"need": "Two paper strips, scissors, coloured pencils",
"read": [
{
"open": [
"What is 2/3 + 1/3? What is 4/4? What do they have in common?"
]
},
"A fraction can be more than one whole. Suppose you have 5 fourths of a cake: that is a whole cake (4 fourths) and 1 fourth more.",
{
"do": "Fold two strips into fourths. Colour all 4 fourths of the first strip and 1 fourth of the second. Count the coloured fourths."
},
{
"fig": "bars",
"rows": [
[
4,
4
],
[
4,
1
]
],
"cap": [
"5 fourths: one whole and one fourth more"
]
},
"You can tell the fractions apart by asking one question: are more parts taken than there are in one whole?",
{
"ray": [
"In the fraction 2/3, the number of parts, two, which are taken, is less than the number of parts, three, into which the unit is divided; hence, the value of the fraction is less than 1."
]
},
{
"ray": [
"A proper fraction is one whose value is less than 1.",
"An improper fraction is one whose value is equal to or greater than 1."
]
},
{
"ask": "Is 5/4 proper or improper? Is 4/4? Is 3/4?",
"then": "5/4 is improper: 5 parts are taken but there are only 4 in a whole, so it is more than 1. 4/4 is improper too, because it is equal to 1. 3/4 is proper: less than 1."
},
"5/4 can also be written as 1 1/4, said \"one and one-fourth\".",
{
"ray": [
"A mixed number is composed of a whole number and a fraction."
]
},
{
"ask": "Write 2 and 3/5 as a mixed number, and say it aloud.",
"then": "2 3/5, said \"two and three-fifths\"."
},
{
"mind": "Picture a box of curry puffs cut in halves. You have 7 halves on your plate. How many whole curry puffs could you make? Is any half left over?"
},
{
"break": "Walk 5 quarter turns. Where are you facing? (4 quarter turns bring you back to the start, and 1 more turns you a quarter.)"
},
{
"notebook": "Copy the meanings of a proper fraction, an improper fraction and a mixed number. Give an example of each."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lesson XXI",
"tell": "Tell Mum how you can tell a proper fraction from an improper one just by looking at it.",
"try": [
[
"How many fourths make one whole?",
"4"
],
[
"6/6 is equal to what whole number?",
"1"
],
[
"Which is improper: 4/9 or 9/4? Type it.",
"9/4"
],
[
"Write two and three-fifths as a mixed number.",
"2 3/5"
],
[
"How many wholes are in 8/4?",
"2"
]
],
"more": [
[
"How many sixths make one whole?",
"6"
],
[
"How many sevenths make one whole?",
"7"
],
[
"Write six and two-thirds as a mixed number.",
"6 2/3"
],
[
"Write four and four-fifths as a mixed number.",
"4 4/5"
],
[
"Write two and two-thirds as a mixed number.",
"2 2/3"
],
[
"How many wholes are in 12/4?",
"3"
],
[
"How many wholes are in 30/6?",
"5"
],
[
"Which is improper: 2/3 or 3/2? Type it.",
"3/2"
],
[
"Which is improper: 8/9 or 9/8? Type it.",
"9/8"
],
[
"How many ninths make one whole?",
"9"
],
[
"How many eighths make one whole?",
"8"
],
[
"Write one and one-fifth as a mixed number.",
"1 1/5"
]
]
},
{
"title": "Mixed numbers to improper fractions",
"need": "Four paper strips, coloured pencils",
"read": [
{
"open": [
"What is an improper fraction? Give Mum an example."
]
},
{
"ray": [
"In 3 1/2 apples, how many halves?",
"Solution.—In 1 apple there are 2 halves; then, in 3 apples there are 3 × 2 halves = 6 halves. 6 halves and 1 half are 7 halves."
]
},
{
"fig": "bars",
"rows": [
[
2,
2
],
[
2,
2
],
[
2,
2
],
[
2,
1
]
],
"cap": [
"3 1/2 apples = 6 halves + 1 half = 7 halves"
]
},
{
"ex": [
"3 1/2 = ?/2",
"Step 1: in 1 there are 2 halves",
"Step 2: in 3 there are 3 × 2 = 6 halves",
"Step 3: 6 halves and 1 half are 7 halves",
"So 3 1/2 = 7/2"
],
"title": "Every step"
},
{
"ask": "How many thirds are in 2 2/3?",
"then": "In 1 there are 3 thirds, so in 2 there are 2 × 3 = 6 thirds. 6 thirds and 2 thirds are 8 thirds. 2 2/3 = 8/3."
},
{
"ray": [
"Rule.—Multiply the integer by the denominator of the fraction; to the product add the numerator, and under the sum write the denominator."
]
},
"An integer is a whole number.",
{
"ask": "Change 5 3/4 to fourths.",
"then": "5 × 4 = 20 fourths, and 20 + 3 = 23 fourths. 5 3/4 = 23/4."
},
{
"break": "March on the spot: 2 whole marches of 4 steps each, then 3 more steps. How many steps is that? You have just changed 2 3/4 into fourths."
},
{
"ask": "Think it through: 4 1/2 dollars. How many half-dollars is that?",
"then": "4 dollars are 4 × 2 = 8 half-dollars, and 1 more half makes 9 half-dollars."
},
{
"notebook": "Copy the solution for 3 1/2 apples. Then write the rule in your own words."
}
],
"src": "Ray's New Practical Arithmetic (1877), Art. 104",
"book": [
2,
3
],
"tell": "Tell Mum, step by step, how many thirds there are in 2 2/3.",
"try": [
[
"How many halves are in 4 1/2?",
"9"
],
[
"Write 2 1/3 as an improper fraction.",
"7/3"
],
[
"Write 3 2/5 as an improper fraction.",
"17/5"
],
[
"Write 2 3/4 as an improper fraction.",
"11/4"
],
[
"How many fourths are in 5 3/4 dollars?",
"23"
]
],
"more": [
[
"How many ninths are in 4 7/9?",
"43"
],
[
"Write 2 4/7 as an improper fraction.",
"18/7"
],
[
"Write 2 1/2 as an improper fraction.",
"5/2"
],
[
"How many sixths are in 2 5/6?",
"17"
],
[
"Write 4 3/5 as an improper fraction.",
"23/5"
],
[
"Write 5 2/3 as an improper fraction.",
"17/3"
],
[
"How many thirds are in 9 1/3?",
"28"
],
[
"Write 3 1/4 as an improper fraction.",
"13/4"
],
[
"Write 4 1/6 as an improper fraction.",
"25/6"
],
[
"How many sixths are in 7 5/6?",
"47"
],
[
"Write 8 2/7 as an improper fraction.",
"58/7"
],
[
"Write 8 1/3 as an improper fraction.",
"25/3"
]
]
},
{
"title": "Improper fractions to mixed numbers",
"need": "Paper strips, coloured pencils",
"read": [
{
"open": [
"How many halves are in 3 1/2? Say each step."
]
},
"Now go the other way. If you have 9 quarters of a dollar, how many dollars is that?",
{
"ray": [
"In 9/4 of a dollar, how many dollars?",
"Solution.—There are 4 fourths in 1 dollar; then, in 9 fourths, there are 9 ÷ 4 = 2 1/4 dollars."
]
},
{
"fig": "bars",
"rows": [
[
4,
4
],
[
4,
4
],
[
4,
1
]
],
"cap": [
"9 fourths = 2 wholes and 1 fourth"
]
},
{
"ex": [
"9/4",
"Step 1: 4 fourths make 1 whole",
"Step 2: how many 4s in 9? 2, with 1 left over",
"Step 3: 2 wholes and 1 fourth = 2 1/4"
],
"title": "Every step"
},
{
"ray": [
"Rule.—Divide the numerator by the denominator; the quotient will be the integer or the mixed number."
]
},
{
"ask": "Change 17/5 to a mixed number.",
"then": "17 ÷ 5 = 3 with 2 left over: 3 wholes and 2 fifths. 17/5 = 3 2/5."
},
{
"ask": "Check 17/5 = 3 2/5 by going back the other way.",
"then": "3 × 5 = 15, and 15 + 2 = 17 fifths. The two rules undo each other, so each checks the other."
},
{
"ask": "What is 12/3?",
"then": "12 ÷ 3 = 4 with nothing left over, so 12/3 is the whole number 4."
},
{
"break": "Count out 11 steps in groups of 4 as you walk: \"1, 2, 3, 4 — one group!\" How many groups, and how many steps left over?"
},
{
"notebook": "Write 9/4 = 2 1/4 and draw the strips. Under it, show the check: 2 × 4 + 1 = 9."
}
],
"src": "Ray's New Practical Arithmetic (1877), Art. 105",
"book": [
0,
1,
4
],
"tell": "Change 17/5 to a mixed number for Mum, then check it by changing it back.",
"try": [
[
"Write 7/2 as a mixed number.",
"3 1/2"
],
[
"Write 11/4 as a mixed number.",
"2 3/4"
],
[
"Write 13/5 as a mixed number.",
"2 3/5"
],
[
"Write 12/3 as a whole number.",
"4"
],
[
"9 quarters of a dollar are how many dollars?",
"2 1/4 dollars"
]
],
"more": [
[
"Write 20/7 as a mixed number.",
"2 6/7"
],
[
"Write 8/2 as a whole number.",
"4"
],
[
"Write 8/3 as a mixed number.",
"2 2/3"
],
[
"Write 43/9 as a mixed number.",
"4 7/9"
],
[
"Write 7/5 as a mixed number.",
"1 2/5"
],
[
"Write 39/7 as a mixed number.",
"5 4/7"
],
[
"Write 54/9 as a whole number.",
"6"
],
[
"Write 31/7 as a mixed number.",
"4 3/7"
],
[
"Write 23/5 as a mixed number.",
"4 3/5"
],
[
"13 quarters of a dollar are how many dollars?",
"3 1/4 dollars"
]
]
}
],
"p4fset": [
{
"title": "A fraction of a set",
"need": "12 beans or buttons, three small bowls",
"read": [
{
"open": [
"What is 12 ÷ 3? What is 1/3 of a whole cake?"
]
},
{
"do": "Share 12 beans equally into 3 bowls. How many beans are in each bowl?"
},
{
"ask": "What fraction of the beans is in one bowl? How many beans is that?",
"then": "One bowl holds 1/3 of the beans, which is 4 beans. 1/3 of 12 is 12 ÷ 3 = 4."
},
{
"ask": "How many beans are in two of the bowls? What fraction of the beans is that?",
"then": "8 beans, which is 2/3 of the beans. 2/3 of 12 is 2 times 4 = 8."
},
{
"fig": "model",
"rows": [
{
"name": "12 beans",
"n": 3,
"k": 2,
"part": "2/3",
"partEnd": "8 beans",
"unit": "4",
"unitAll": true,
"whole": "12",
"wholeStage": 0
}
],
"cap": [
"12 beans in 3 equal groups",
"Each group is 1/3: 4 beans",
"2/3 is 2 groups: 2 × 4 = 8 beans"
]
},
"A fraction of a number is found the same way, always going through one part first.",
{
"ray": [
"A yard of cloth costs $6, what would 2/3 of a yard cost?",
"Solution.—1/3 of a yard would cost 1/3 of $6, which is $2; then, 2/3 of a yard would cost 2 times $2, which are $4."
]
},
{
"rule": "To find a fraction of a number, divide by the denominator to find one part, then multiply by the numerator."
},
{
"ex": [
"3/4 of 20",
"Step 1: 1/4 of 20 = 20 ÷ 4 = 5",
"Step 2: 3/4 of 20 = 3 × 5 = 15"
],
"title": "Every step"
},
"A fraction can also tell what part of a set something is.",
{
"ask": "James had 7 marbles and gave his brother 4 of them. What part of his marbles did he give away?",
"then": "He gave away 4 of his 7 marbles: 4/7 of them."
},
{
"break": "Do 3/4 of 8 hops. (One-fourth of 8 is 2, so three-fourths is 6.)"
},
{
"notebook": "Draw the model for 2/3 of 12. Write the solution for the cloth under it."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lessons XXII, XXIII",
"tell": "Show Mum with beans how you find 2/3 of 12, and say the two steps.",
"try": [
[
"What is 2/3 of 9?",
"6"
],
[
"What is 3/4 of 20?",
"15"
],
[
"A melon is worth 8 cents. What are 3/4 of it worth?",
"6 cents"
],
[
"A dozen eggs costs 12 cents. What do 5/6 of a dozen cost?",
"10 cents"
],
[
"James had 7 marbles and gave his brother 4. What part did he give away?",
"4/7"
]
],
"more": [
[
"What is 5/7 of 49?",
"35"
],
[
"What is 6/7 of 14?",
"12"
],
[
"What is 4/5 of 10?",
"8"
],
[
"What is 5/7 of 14?",
"10"
],
[
"What is 2/5 of 45?",
"18"
],
[
"What is 1/5 of 35?",
"7"
],
[
"What is 1/2 of 6?",
"3"
],
[
"Mei had 8 marbles and gave her brother 3 of them. What part did she give away?",
"3/8"
],
[
"What is 2/3 of 6?",
"4"
],
[
"What is 1/2 of 18?",
"9"
],
[
"What is 1/4 of 32?",
"8"
],
[
"What is 2/3 of 24?",
"16"
]
]
},
{
"title": "Through one: from some to more",
"need": "Your notebook",
"read": [
{
"open": [
"What is 3/4 of 20? Say the two steps."
]
},
"A whole family of problems is solved the same way: first find what ONE costs, then as many as you need.",
{
"ray": [
"If 3 oranges are worth 15 cents, what are 2 oranges worth?",
"Solution.—1 orange is worth 1/3 of 15, or 5, cents; then, 2 oranges are worth 2 times 5 cents, which are 10 cents."
]
},
{
"fig": "model",
"rows": [
{
"name": "3 oranges",
"n": 3,
"k": 2,
"part": "2 oranges",
"partEnd": "10 cents",
"unit": "5 ct",
"unitAll": true,
"whole": "15 cents",
"wholeStage": 0
}
],
"cap": [
"3 oranges cost 15 cents",
"1 orange: 15 ÷ 3 = 5 cents",
"2 oranges: 2 × 5 = 10 cents"
]
},
{
"ex": [
"5 barrels of flour sell for $30. What would 3 barrels sell for?",
"Step 1: 1 barrel sells for $30 ÷ 5 = $6",
"Step 2: 3 barrels sell for 3 × $6 = $18"
],
"title": "Every step"
},
"Notice the two steps, divide and then multiply, are the same two steps as finding 3/4 of a number. The model drawing is the same too.",
{
"ask": "A grocer sells 7 pounds of sugar for 70 cents. What will he sell 5 pounds for?",
"then": "1 pound sells for 70 ÷ 7 = 10 cents; then 5 pounds sell for 5 × 10 = 50 cents."
},
{
"ask": "A lady bought 8 yards of calico for 72 cents. She found she needed 5 yards more of the same. How much did they cost?",
"then": "1 yard cost 72 ÷ 8 = 9 cents; 5 yards cost 5 × 9 = 45 cents."
},
{
"mind": "Picture 4 kaya toasts on a plate that cost 8 dollars together. Cover 3 of them with your hand. How much are the 3 you cannot see?"
},
{
"break": "If 4 star jumps take 4 seconds, how long do 6 take? Try it with a clock."
},
{
"game": "Make up your own \"through one\" problem about something at the hawker centre. Give it to Mum to solve."
},
{
"notebook": "Draw the model for the oranges and write the solution beside it."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lesson XXII",
"tell": "Tell Mum how you found the cost of 2 oranges, and why you found the cost of 1 orange first.",
"try": [
[
"3 yards of cloth cost $9. What will 1 yard cost?",
"$3"
],
[
"3 oranges are worth 15 cents. What are 2 oranges worth?",
"10 cents"
],
[
"5 barrels of flour sell for $30. What would 3 barrels sell for?",
"$18"
],
[
"A grocer sells 7 pounds of sugar for 70 cents. What will he sell 5 pounds for?",
"50 cents"
],
[
"12 calves cost $120. What did 7 of them cost?",
"$70"
]
],
"more": [
[
"5 kaya toasts cost 30 cents. What do 12 cost?",
"72 cents"
],
[
"3 eggs cost 12 cents. What do 8 cost?",
"32 cents"
],
[
"9 bus rides cost 18 cents. What do 8 cost?",
"16 cents"
],
[
"6 notebooks cost $18. What do 12 cost?",
"$36"
],
[
"6 pencils cost 42 cents. What do 8 cost?",
"56 cents"
],
[
"8 kaya toasts cost 80 cents. What do 9 cost?",
"90 cents"
],
[
"6 kaya toasts cost 78 cents. What do 2 cost?",
"26 cents"
],
[
"2 notebooks cost $12. What do 11 cost?",
"$66"
],
[
"6 eggs cost 36 cents. What do 8 cost?",
"48 cents"
],
[
"3 pairs of socks cost $12. What do 9 cost?",
"$36"
],
[
"6 notebooks cost $12. What do 7 cost?",
"$14"
],
[
"8 eggs cost 88 cents. What do 2 cost?",
"22 cents"
]
]
},
{
"title": "Through one: finding the whole",
"need": "Your notebook",
"read": [
{
"open": [
"3 oranges cost 15 cents. What do 2 cost? Say both steps."
]
},
"Now turn the question round. You know what a PART is worth. What is the whole worth?",
{
"ray": [
"If 2/3 of a lemon are worth 6 cents, what is the lemon worth?",
"Solution.—1/3 of the lemon is worth 1/2 of 6 cents = 3 cents; then, the lemon is worth 3 times 3 cents = 9 cents."
]
},
{
"fig": "model",
"rows": [
{
"name": "Lemon",
"n": 3,
"k": 2,
"part": "2/3 = 6 cents",
"unit": "3 ct",
"unitAll": true,
"whole": "9 cents"
}
],
"cap": [
"2 thirds of the lemon are worth 6 cents",
"1 third: 6 ÷ 2 = 3 cents",
"The whole lemon: 3 × 3 = 9 cents"
]
},
{
"ask": "Why do we divide 6 by 2, and not by 3?",
"then": "Because the 6 cents is the price of 2 thirds. Sharing it between those 2 parts gives the price of 1 third."
},
{
"ex": [
"3/4 of a barrel of flour cost $9. What will a barrel cost?",
"Step 1: 1/4 of a barrel costs $9 ÷ 3 = $3",
"Step 2: the barrel (4 fourths) costs 4 × $3 = $12"
],
"title": "Every step"
},
"Here is the same question with plain numbers.",
{
"ray": [
"6 is 2/7 of what number?",
"Solution.—1/7 of the number is 1/2 of 6 = 3; then, the number is 7 times 3 = 21."
]
},
{
"ask": "Check: is 2/7 of 21 really 6?",
"then": "1/7 of 21 is 3, and 2/7 is 2 × 3 = 6. Yes."
},
{
"break": "Take 3 steps across the room and call it 1/4 of the way. How many steps do you think the whole way is? Walk it and see."
},
{
"notebook": "Draw the model for the lemon. Write the solution under it, and the check."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lesson XXIV",
"tell": "Tell Mum how you found the price of the whole lemon, and why you divided by 2.",
"try": [
[
"1/3 of an orange is worth 2 cents. What is the orange worth?",
"6 cents"
],
[
"3/4 of a barrel of flour cost $9. What will a barrel cost?",
"$12"
],
[
"2/5 of a pound of coffee cost 10 cents. What is the price of a pound?",
"25 cents"
],
[
"4/5 of a pound of butter cost 12 cents. What will a pound cost?",
"15 cents"
],
[
"6 is 2/7 of what number?",
"21"
]
],
"more": [
[
"1/2 of a melon cost 9 cents. What does the whole cost?",
"18 cents"
],
[
"1/3 of a ribbon cost 6 cents. What does the whole cost?",
"18 cents"
],
[
"5/7 of a pineapple cost 15 cents. What does the whole cost?",
"21 cents"
],
[
"4/7 of a melon cost 12 cents. What does the whole cost?",
"21 cents"
],
[
"1/4 of a melon cost 3 cents. What does the whole cost?",
"12 cents"
],
[
"1/3 of a ribbon cost 5 cents. What does the whole cost?",
"15 cents"
],
[
"8 is 4/9 of what number?",
"18"
],
[
"6 is 3/8 of what number?",
"16"
],
[
"6 is 2/3 of what number?",
"9"
],
[
"2/5 of a melon cost 18 cents. What does the whole cost?",
"45 cents"
],
[
"4/5 of a bag of rice cost 12 cents. What does the whole cost?",
"15 cents"
],
[
"1/4 of a melon cost 5 cents. What does the whole cost?",
"20 cents"
]
]
}
],
"p4fadd": [
{
"title": "Adding fractions with different denominators",
"need": "Paper strips, coloured pencils",
"read": [
{
"open": [
"1/2 + 1/4 = ? Why must you change the 1/2 first?"
]
},
"Last year the denominators were related: one went into the other. Now try 1/2 + 1/3. Neither 2 nor 3 goes into the other.",
{
"ray": [
"The common denominator may be found by multiplying the denominators together, or by finding their least common multiple, that is, the least number that can be divided by them."
]
},
{
"ask": "What is a common denominator for 1/2 and 1/3?",
"then": "2 × 3 = 6. 6 is also the least number both 2 and 3 divide into. So change both to sixths."
},
{
"fig": "bars",
"rows": [
[
2,
1
],
[
3,
1
],
[
6,
5
]
],
"cap": [
"1/2 + 1/3 = 3/6 + 2/6 = 5/6"
]
},
{
"ex": [
"1/2 + 1/3",
"Step 1: a common denominator is 6",
"Step 2: 1/2 = 3/6 and 1/3 = 2/6",
"Step 3: 3/6 + 2/6 = 5/6"
],
"title": "Every step"
},
{
"ex": [
"Thomas gave 3/4 of a dollar for a knife, and 1/2 of a dollar for a ball. How much did he give for both?",
"Step 1: 1/2 = 2/4",
"Step 2: 3/4 + 2/4 = 5/4",
"Step 3: 5/4 = 1 1/4 dollars"
],
"title": "Every step"
},
"When the answer is an improper fraction, change it to a mixed number. When it can be simplified, simplify it.",
{
"ask": "Use the least common multiple to add 3/4 and 1/6.",
"then": "The least number that both 4 and 6 divide into is 12. 3/4 = 9/12 and 1/6 = 2/12. 9/12 + 2/12 = 11/12."
},
{
"ask": "Why is 12 better than 24 for 3/4 + 1/6, even though 4 × 6 = 24?",
"then": "Both work, but with 12 the numbers are smaller and you do not need to simplify at the end. 18/24 + 4/24 = 22/24 = 11/12, the same answer."
},
{
"break": "Stand up. Clap every 2 counts and stamp every 3 counts, counting to 12. On which counts do you clap and stamp together? Those are the common multiples of 2 and 3."
},
{
"notebook": "Write 1/2 + 1/3 with every step and draw the three strips beside it."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lessons XXIX, XXX; Ray's New Practical Arithmetic (1877), Art. 111",
"book": [
0,
1,
2
],
"tell": "Add 1/2 and 1/3 aloud for Mum, saying why you change both fractions first.",
"try": [
[
"1/2 + 1/3",
"5/6"
],
[
"1/3 + 1/4",
"7/12"
],
[
"2/3 + 1/4",
"11/12"
],
[
"Thomas gave 3/4 of a dollar for a knife and 1/2 of a dollar for a ball. How much for both?",
"1 1/4 dollars"
],
[
"A copy-book cost $1/10 and a reader $1/2. How much did both cost?",
"3/5 of a dollar"
]
],
"more": [
[
"7/9 + 9/10",
"1 61/90"
],
[
"2/9 + 1/2",
"13/18"
],
[
"1/3 + 2/5",
"11/15"
],
[
"7/12 + 1/8",
"17/24"
],
[
"3/4 + 4/5",
"1 11/20"
],
[
"4/9 + 3/8",
"59/72"
],
[
"2/3 + 1/5",
"13/15"
],
[
"8/9 + 1/5",
"1 4/45"
],
[
"1/3 + 1/2",
"5/6"
],
[
"5/6 + 3/4",
"1 7/12"
],
[
"5/12 + 1/5",
"37/60"
],
[
"1/5 + 4/9",
"29/45"
]
]
},
{
"title": "Taking away, and what is left",
"need": "Paper strips, coloured pencils",
"read": [
{
"open": [
"What is a common denominator for 1/3 and 1/4? How did you find it?"
]
},
{
"ask": "James received 1/2 an orange and Charles 1/3. How much more did James receive than Charles?",
"then": "A common denominator is 6. 1/2 = 3/6 and 1/3 = 2/6. 3/6 − 2/6 = 1/6. James received 1/6 of an orange more."
},
{
"ex": [
"3/4 − 2/3",
"Step 1: a common denominator is 12",
"Step 2: 3/4 = 9/12 and 2/3 = 8/12",
"Step 3: 9/12 − 8/12 = 1/12"
],
"title": "Every step"
},
"Many problems give some parts away and ask what is left. The whole is always 1, which you can write with the common denominator.",
{
"ray": [
"Mary divided a quart of pecans, giving Ann 1/3, and Jane 1/4 of them: what had she left?",
"Solution.—Mary gave away 1/3 + 1/4 = 7/12 of a quart; she had left 12/12 − 7/12 = 5/12 of a quart."
]
},
{
"fig": "model",
"rows": [
{
"name": "Pecans",
"n": 12,
"k": 7,
"part": "given away 7/12",
"whole": "12/12",
"wholeStage": 0
}
],
"cap": [
"Ann 4/12 and Jane 3/12: 7/12 given away",
"Left: 12/12 − 7/12 = 5/12"
]
},
{
"ask": "A pole stands in a pond: 1/2 of it is in the air and 1/3 in the water. What part is in the mud at the bottom?",
"then": "1/2 + 1/3 = 3/6 + 2/6 = 5/6 is in the air and water. 6/6 − 5/6 = 1/6 is in the mud."
},
{
"ask": "Check the pole by adding all three parts.",
"then": "3/6 + 2/6 + 1/6 = 6/6 = 1, the whole pole."
},
{
"mind": "Picture a long pole standing in a pond, with half of it up in the air. Now see the water line and the mud. Which is the shortest part?"
},
{
"break": "Walk 1/2 of the way across the room, then 1/3 of the way more. How much of the way is left? Is it a short walk or a long one?"
},
{
"notebook": "Draw the pole in the pond and label the three parts with their fractions."
}
],
"src": "Ray's New Intellectual Arithmetic (1877), Lessons XXXI, XXXII",
"book": [
12,
13,
14,
15
],
"tell": "Tell Mum how you found what part of the pole is in the mud, and how you checked it.",
"try": [
[
"1/2 − 1/3",
"1/6"
],
[
"3/4 − 2/3",
"1/12"
],
[
"4/5 − 1/2",
"3/10"
],
[
"1/2 of a pole is in the air and 1/3 in the water. What part is in the mud?",
"1/6"
],
[
"Thomas gives Ann 1/2 of an orange and Lucy 2/5. How much does he have left?",
"1/10 of an orange"
]
],
"more": [
[
"5/9 − 1/2",
"1/18"
],
[
"5/6 − 5/9",
"5/18"
],
[
"1/2 − 2/5",
"1/10"
],
[
"8/9 − 1/2",
"7/18"
],
[
"7/12 − 1/10",
"29/60"
],
[
"3/4 − 1/10",
"13/20"
],
[
"Ali gives away 1/5 of a cake in the morning and 2/3 in the afternoon. What part of the cake is left?",
"2/15"
],
[
"Ali gives away 1/4 of a cake in the morning and 1/3 in the afternoon. What part of the cake is left?",
"5/12"
],
[
"Ali gives away 1/5 of a cake in the morning and 3/8 in the afternoon. What part of the cake is left?",
"17/40"
],
[
"4/5 − 1/4",
"11/20"
],
[
"7/8 − 3/5",
"11/40"
],
[
"5/6 − 7/10",
"2/15"
]
]
}
],
"_weeks": {
"p6fdiv": [
{
"title": "Dividing fractions, part 1",
"overview": "This week Emma learns where fractions come from and how to divide them by whole numbers, the way Ray builds it: first by dividing the numerator, then by multiplying the denominator when the numerator will not divide, then how many times a fraction is contained in a whole number. The thread through the week is Ahmes, the Egyptian scribe who shared loaves among ten men.",
"needs": [
"Mixed numbers and improper fractions; fraction of a set; unlike fractions",
"Equivalent fractions; simplest form; related fractions",
"Division as a fraction; mixed numbers; multiplying fractions"
],
"prep": [
"Cut 10 strips of paper, about 3 cm wide, from the long side of A4 sheets.",
"If you like, find a photo of the Rhind Papyrus online (it is in the British Museum) to show her on Day 1."
],
"materials": [
"Paper strips (10)",
"Coloured pencils",
"Maths notebook with grid paper",
"Ruler"
],
"mental": [
[
"Half of 3/4",
"3/8"
],
[
"A third of 3/5",
"1/5"
],
[
"How many quarters in 2?",
"8"
],
[
"3/5 of 10",
"6"
],
[
"How many halves in 4 1/2?",
"9"
],
[
"2/3 of 12",
"8"
]
],
"days": [
0,
1,
2,
3,
"review"
],
"review": "Day 5 is for review and catching up. Finish any day not done. Then she does a mixed set drawn from her record: anything she got wrong this week, older chapters due for review, and this week's exercises from Ray. End with Math Jeopardy: give her an answer, such as 2/9, and she makes up a question and a story that gives that answer."
},
{
"title": "Dividing fractions, part 2",
"days": [
4,
5,
6,
"review"
]
}
],
"frac": [
{
"title": "Halves, thirds and fourths",
"overview": "This week she meets fractions the way Ray begins them: one whole thing cut into equal parts, the names before the signs. Halves, thirds and fourths with strips and an apple, then the written fraction with its numerator and denominator.",
"needs": [
"Multiplication and division (concepts; × within 40, ÷ within 20)"
],
"prep": [
"Cut 10 paper strips, about 3 cm wide, from the long side of A4 sheets.",
"Have an apple ready for Day 1, and a knife for you to cut it."
],
"materials": [
"Paper strips (10)",
"Coloured pencils",
"An apple",
"Squared paper",
"Ruler"
],
"mental": [
[
"How many halves in 3 apples?",
"6"
],
[
"How many thirds in 2 apples?",
"6"
],
[
"How many fourths in 1 whole?",
"4"
],
[
"Half of 10",
"5"
],
[
"Which is bigger, a third or a fourth of the same cake?",
"a third"
],
[
"A cake is 4 dollars. One-fourth of it?",
"$1"
]
],
"days": [
0,
1,
2,
"review"
]
},
{
"title": "Comparing, adding and taking away fractions",
"overview": "She compares fractions with the same denominator, adds them and takes them away, always inside one whole. The idea for the week is Ray's: when the denominators are the same the parts are the same size, so you work with them just as you would with cents.",
"needs": [
"Fraction of a whole; adding like fractions",
"Addition and subtraction within 100"
],
"prep": [
"Fold a few strips into eighths ahead of time if folding in eighths is hard for her."
],
"materials": [
"Paper strips",
"Coloured pencils"
],
"mental": [
[
"3 fifths and 1 fifth",
"4/5"
],
[
"5 eighths take away 2 eighths",
"3/8"
],
[
"1 whole take away 1 fourth",
"3/4"
],
[
"How many more sixths make 4/6 a whole?",
"2"
],
[
"A melon is 8 cents. What is 1/4 of it worth?",
"2 cents"
]
],
"days": [
3,
4,
5,
"review"
]
}
],
"p3equiv": [
{
"title": "Equivalent fractions",
"overview": "This week she finds that the same amount can have many names: 1/2 = 2/4 = 4/8. She sees why multiplying or dividing both terms by the same number keeps the value (more parts, but smaller; fewer parts, but bigger), and uses her times tables to put fractions in their simplest form.",
"needs": [
"Fraction of a whole; adding like fractions",
"Tables of 6, 7, 8 and 9"
],
"prep": [
"Cut 10 paper strips, about 3 cm wide, from the long side of A4 sheets."
],
"materials": [
"Paper strips (10)",
"Coloured pencils",
"Maths notebook"
],
"mental": [
[
"How many fourths in 1/2?",
"2"
],
[
"How many sixths in 2/3?",
"4"
],
[
"3/4 = ?/8",
"6"
],
[
"6/8 in simplest form",
"3/4"
],
[
"2/3 = 8/?",
"12"
],
[
"An apple costs 2 cents. What part of it costs 1 cent?",
"1/2"
]
],
"days": [
0,
1,
2,
"review"
]
},
{
"title": "Comparing, adding and taking away fractions",
"overview": "She compares fractions by giving them a common denominator, then adds and takes away related fractions (halves with fourths, thirds with sixths) inside one whole. Ray's melon and his farmer's field carry the week.",
"needs": [
"Equivalent fractions; simplest form; related fractions"
],
"materials": [
"Paper strips",
"Coloured pencils"
],
"mental": [
[
"Which is bigger, 2/3 or 2/5?",
"2/3"
],
[
"1/2 + 1/4",
"3/4"
],
[
"1/3 + 1/6",
"1/2"
],
[
"1 − 3/8",
"5/8"
],
[
"1/2 − 1/4",
"1/4"
]
],
"days": [
3,
4,
"review"
]
}
],
"p4mixed": [
{
"title": "Mixed numbers and a fraction of a set",
"overview": "This week she meets fractions bigger than one whole and changes them both ways, using Ray's apples and quarters of a dollar. Then she finds a fraction of a number with beans, the way Ray does it: first find one part, then as many parts as you need.",
"needs": [
"Equivalent fractions; simplest form; related fractions",
"Multiplication and division algorithms (up to 4 digits)"
],
"prep": [
"Cut 8 paper strips.",
"Put out 12 dried beans or buttons and three small bowls for Day 4."
],
"materials": [
"Paper strips (8)",
"Coloured pencils",
"12 beans or buttons",
"3 small bowls"
],
"mental": [
[
"How many halves in 4 1/2?",
"9"
],
[
"7/2 as a mixed number",
"3 1/2"
],
[
"How many thirds in 2 2/3?",
"8"
],
[
"2/3 of 9",
"6"
],
[
"3/4 of 20",
"15"
],
[
"9 quarters of a dollar",
"$2 1/4"
]
],
"days": [
0,
1,
2,
3,
"review"
]
},
{
"title": "Through one; adding and taking away fractions",
"overview": "Two days of Ray's \"through one\" reasoning, which is what model drawing in PSLE problem sums is built on: from the price of some find the price of one, then of more; from the value of a part, find the whole. Then she adds and takes away fractions whose denominators are not related, finding a common denominator.",
"needs": [
"Mixed numbers and improper fractions; fraction of a set; unlike fractions",
"Factors and multiples"
],
"materials": [
"Paper strips",
"Coloured pencils",
"Maths notebook"
],
"mental": [
[
"3 oranges cost 15 cents. 2 oranges?",
"10 cents"
],
[
"1/3 of an orange is 2 cents. The orange?",
"6 cents"
],
[
"6 is 2/7 of what number?",
"21"
],
[
"1/2 + 1/3",
"5/6"
],
[
"1/2 − 1/3",
"1/6"
],
[
"A common denominator for 3/4 and 1/6",
"12"
]
],
"days": [
4,
5,
6,
7,
"review"
]
}
],
"p5fdiv": [
{
"title": "Fractions and division; adding mixed numbers",
"overview": "This week she sees that a fraction is a division written down (3 ÷ 4 = 3/4), changes fractions to decimals, and adds mixed numbers both of Ray's ways: as improper fractions, and wholes and fractions separately.",
"needs": [
"Mixed numbers and improper fractions; fraction of a set; unlike fractions",
"Decimals to 3 places; the four operations with decimals"
],
"prep": [
"Cut out 3 paper circles (draw round a cup) for Day 1."
],
"materials": [
"Paper circles (3)",
"Scissors",
"Paper strips",
"Maths notebook"
],
"mental": [
[
"3 ÷ 4 as a fraction",
"3/4"
],
[
"7 ÷ 2 as a mixed number",
"3 1/2"
],
[
"3/5 as a decimal",
"0.6"
],
[
"1/4 as a decimal",
"0.25"
],
[
"1 1/2 + 2 1/2",
"4"
],
[
"2 1/2 + 1 1/4",
"3 3/4"
]
],
"days": [
0,
1,
2,
"review"
]
},
{
"title": "Taking away mixed numbers; multiplying fractions",
"overview": "She takes away mixed numbers, taking 1 from the wholes when the fraction is too small, the way she exchanges a ten in whole numbers. Then she multiplies fractions and mixed numbers by whole numbers.",
"needs": [
"Division as a fraction; mixed numbers; multiplying fractions"
],
"materials": [
"Paper strips",
"Coloured pencils",
"Maths notebook"
],
"mental": [
[
"5 − 2/3",
"4 1/3"
],
[
"3 1/4 − 1 3/4",
"1 1/2"
],
[
"3 × 1/2",
"1 1/2"
],
[
"4 × 3/4",
"3"
],
[
"2/3 of 6",
"4"
],
[
"12 × 2 1/2",
"30"
]
],
"days": [
3,
4,
5,
6,
"review"
]
},
{
"title": "A fraction of a fraction",
"overview": "She finds a fraction of a fraction by folding paper, then finds Ray's rule for multiplying fractions and cancels before she multiplies. The week ends with Ray's harder \"through one\" problems, the kind PSLE asks as before-and-after or comparison problems, each with a model drawing.",
"needs": [
"Division as a fraction; mixed numbers; multiplying fractions"
],
"prep": [
"Have a few sheets of scrap paper for folding."
],
"materials": [
"Scrap paper",
"Coloured pencils",
"Maths notebook"
],
"mental": [
[
"1/2 of 1/2",
"1/4"
],
[
"1/3 of 1/4",
"1/12"
],
[
"1/2 of 3/4",
"3/8"
],
[
"2/3 × 3/4",
"1/2"
],
[
"3/4 of 8 is 2/3 of what?",
"9"
]
],
"days": [
7,
8,
9,
"review"
]
}
]
}
};
