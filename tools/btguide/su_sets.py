"""Practice problems quoted from Strayer & Upton, Practical Arithmetics, First Book (book page in each source line).
Answers are worked out here, not taken from a key."""
P = 'Strayer-Upton, First Book, p. '
def S(page, q, a, unit=''):
    return {'t': 'think', 'q': q, 'ans': str(a) + unit, 'a': str(a), 'src': P + str(page)}

ADD9 = [
 S(1, 'Edna knocked down 4 pins with her first ball and 3 pins with her second. What was her score?', 4 + 3),
 S(1, 'Anna knocked down 8 pins and then 1 pin. What was her score?', 8 + 1),
 S(1, 'Mary knocked down 2 pins and then 3 pins. What was her score?', 2 + 3),
 S(1, 'Fred knocked down 5 pins and then 2 pins. What was his score?', 5 + 2),
 S(1, 'Will knocked down 7 pins and then 2 pins. What was his score?', 7 + 2),
 S(1, 'Bob knocked down 6 pins and then 2 pins. What was his score?', 6 + 2),
 S(3, "Tom's bean bags land on 4 and on the floor, which counts 0. How many are 4 + 0?", 4 + 0),
 S(4, 'Sam had 2 white rabbits. His father gave him 5 rabbits more. How many rabbits did Sam have then?', 2 + 5),
 S(4, "Elsa's doll had 3 pink dresses and 6 blue dresses. How many dresses had the doll?", 3 + 6),
 S(4, 'Ann had 3 cents. Her mother gave her 2 cents more. How many cents had she then?', 3 + 2, '¢'),
 S(4, 'Jane bought a pencil for 2 cents and a balloon for 7 cents. How many cents did she spend?', 2 + 7, '¢'),
 S(4, 'Ruth spent 4 cents for milk and 3 cents for crackers. How much did she spend for both?', 4 + 3, '¢'),
 S(4, 'James put 5 cents in his new bank on Monday and 4 cents the next day. How much money was in the bank then?', 5 + 4, '¢'),
]
SUB10 = [
 S(8, 'Tom had 3¢ and he earned 5¢. How much did he have then?', 3 + 5, '¢'),
 S(8, 'Tom now has 8¢. If he spends 3¢, how many cents has he left?', 8 - 3, '¢'),
 S(8, 'Ann has 8¢. If she spends 5¢, how many cents has she left?', 8 - 5, '¢'),
 S(8, 'There are 8 apples on a table. Joe takes 3 of them away. How many apples are left on the table?', 8 - 3),
 S(9, 'Alice has 6 dolls. She gives 2 dolls to Rose. How many dolls has Alice left?', 6 - 2),
 S(9, 'George has 7¢. He spends 3¢ for candy. How many cents has he left?', 7 - 3, '¢'),
 S(9, 'Jack has 7 marbles and loses 2 marbles. How many marbles has he left?', 7 - 2),
 S(9, 'Charles had 8 rabbits, but 4 of them ran away. How many rabbits had Charles left?', 8 - 4),
 S(9, 'Janet had 9 jackstones. She gave 4 of them to her sister. How many jackstones had Janet left?', 9 - 4),
 S(9, 'Mother had 10 eggs. She used 5 eggs for a cake. How many eggs were left?', 10 - 5),
 S(9, 'Billy had 5 little cakes. He ate 1 cake. How many cakes had he left?', 5 - 1),
 S(9, 'Lillian and Harry caught 8 fish. Mother cooked 5 fish for lunch. How many fish were left?', 8 - 5),
 S(10, 'Betty had 9¢ and spent 5¢ for candy. How many cents had Betty left?', 9 - 5, '¢'),
 S(10, 'Will had 7 peanuts and ate 5 of them. How many peanuts did he have left?', 7 - 5),
 S(10, 'George bought 8 white mice and put them in the barn. The next day he could find only 5 of them. How many mice had run away?', 8 - 5),
]
TO20 = [
 S(21, 'Yesterday Dick spent 5¢ for car fare and 7¢ for marbles. How much did he spend in all?', 5 + 7, '¢'),
 S(21, 'At the picnic Jane bought a pear for 4¢ and a box of crackers for 7¢. How much did both cost?', 4 + 7, '¢'),
 S(21, 'There were 13 children playing games. If 7 of them were girls, how many boys were there?', 13 - 7),
 S(21, 'For his lunch Harry bought a sandwich for 7¢, a peach for 2¢, and a glass of milk for 5¢. How much did this lunch cost?', 7 + 2 + 5, '¢'),
 S(21, 'Ed had 13 peanuts. He fed 9 peanuts to the squirrels. How many peanuts did he have left?', 13 - 9),
 S(21, 'Betty had 15¢ when she went to the school store. She spent 8¢ for pencils. How many cents did she have left?', 15 - 8, '¢'),
 S(21, 'Billy wants to buy a pencil that costs 15¢. He has saved 9¢. How much more does he need?', 15 - 9, '¢'),
 S(21, 'May put 2¢ in her bank on Saturday, 5¢ on Sunday, 2¢ on Monday, and 5¢ on Tuesday. How much money was then in her bank?', 2 + 5 + 2 + 5, '¢'),
 S(21, "Helen's mother gave her 10¢. Helen bought a ball for 5¢. How much did Helen have left?", 10 - 5, '¢'),
 S(21, 'Tom paid 7¢ for a whistle and 8¢ for a top. How much did he pay for both?', 7 + 8, '¢'),
 S(21, 'Robert caught 7 fish and Will caught 16 fish. How many fish did both boys catch?', 7 + 16),
]
MONEY_ND = [  # nickels and dimes
 S(14, 'Rose has 6 new nickels. Each nickel is worth 5 cents. Count the nickels by 5s. How many cents has Rose?', 30, '¢'),
 S(14, '2 nickels = how many cents?', 10, '¢'), S(14, '4 nickels = how many cents?', 20, '¢'),
 S(14, '4 dimes = how many cents?', 40, '¢'), S(14, '7 dimes = how many cents?', 70, '¢'),
 S(14, '1 nickel and 4 cents equal how many cents?', 9, '¢'), S(14, '1 dime and 6 cents equal how many cents?', 16, '¢'),
 S(14, '6 dimes and 1 nickel equal how many cents?', 65, '¢'),
 S(13, "Jessie received a dime yesterday for running errands and Agnes received a nickel. How much more did Jessie get than Agnes?", 5, '¢'),
 S(13, 'How many cents equal 2 dimes and 1 nickel?', 25, '¢'),
 S(13, "Every week Frank's father gives him a nickel and a dime as his allowance. How many cents does this make?", 15, '¢'),
]
MONEY_Q = [  # quarters, half dollars, dollars
 S(14, 'Count by 5s to 25. How many nickels make a quarter?', 5),
 S(14, '10 nickels make 50 cents. How many nickels make a half dollar?', 10),
 S(14, 'How many dimes make 100¢?', 10), S(14, '1 half dollar equals how many dimes?', 5),
 S(14, '1 quarter and 2 cents equal how many cents?', 27, '¢'), S(14, '1 quarter and 1 dime equal how many cents?', 35, '¢'),
 S(14, 'Jack has $4 and Elsie has $6. How many dollars have both?', 10),
 S(13, "Lucy's aunt gave her a dollar bill for her birthday. How many cents is a dollar bill worth?", 100, '¢'),
]
TENS = [
 S(11, 'How many cents will there be in 5 piles containing 10 cents each?', 50, '¢'),
 S(11, 'How many cents in 7 piles of 10 cents?', 70, '¢'), S(11, 'How many cents in 9 piles of 10 cents?', 90, '¢'),
 S(11, "How many 10's make 50?", 5), S(11, "How many 10's make 80?", 8),
 S(11, 'How many are 2 tens and 4 tens? How many are 20 and 40?', 60),
 S(11, 'Betty spent 40¢ for a doll and 30¢ for a book. How much did she spend in all?', 70, '¢'),
 S(11, 'Richard paid 10¢ for paper and 50¢ for a set of paints. How much did he spend in all?', 60, '¢'),
 S(12, 'What number comes next after 45?', 46), S(12, 'What number comes next after 63?', 64),
]
TWOFIG = [
 S(29, 'Jane spent 25¢ for a doll and 22¢ for a teddy bear. How much did she spend for both?', 25 + 22, '¢'),
 S(29, 'At the picnic there were 21 girls and 18 boys. How many children were there all together?', 21 + 18),
 S(31, 'Ann is shopping for her dolls. Shoes for the large doll will cost 37¢. Shoes for the small doll will cost 22¢. How much will shoes for both dolls cost?', 37 + 22, '¢'),
 S(31, "A rug for Ann's doll house will cost 18¢. If Ann buys the wool and makes a rug, it will cost her 9¢. How much will Ann save if she makes the rug herself?", 18 - 9, '¢'),
 S(31, "Ann wants a doll's bed marked 45¢ and a doll's chair marked 23¢. How much will both cost?", 45 + 23, '¢'),
 S(31, 'Mary has 15¢ to spend. If she buys a box of dishes that costs 8¢, how much will she have left?', 15 - 8, '¢'),
 S(31, 'Fred bought two dolls for his sister Betty. He paid 53¢ for one doll and 21¢ for the other. How much did he pay for both?', 53 + 21, '¢'),
 S(32, 'Ann saved 42¢ last month and 35¢ this month. How many cents did she save in the two months?', 42 + 35, '¢'),
 S(32, 'Bob had 33 marbles. Yesterday he bought 24 marbles. How many marbles has Bob in all?', 33 + 24),
]

def pools(term, week):
    """which sets suit this point in the year"""
    if term == 1 and week <= 4: return [ADD9, SUB10]
    if term == 1 and week <= 6: return [ADD9, SUB10, TO20[:2] + TO20[8:10]]
    if term == 1: return [TO20[:-1], SUB10, ADD9] + ([MONEY_ND[1:4] + MONEY_ND[5:7]] if week >= 7 else [])
    if term == 2 and week <= 2: return [TO20, TENS, MONEY_ND]
    if term == 2: return [TENS, TWOFIG, MONEY_ND] + ([MONEY_Q[:2] + MONEY_Q[4:6]] if week >= 3 else [])
    return [TO20, TWOFIG, MONEY_Q, MONEY_ND]
