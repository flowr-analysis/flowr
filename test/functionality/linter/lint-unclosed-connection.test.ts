import { describe } from 'vitest';
import { assumeLoadedPackages, withTreeSitter } from '../_helper/shell';
import { assertLinter } from '../_helper/linter';
import { LintingResultCertainty } from '../../../src/linter/linter-format';

assumeLoadedPackages('DBI', 'withr');

describe('flowR linter', withTreeSitter(parser => {
	describe('unclosed-connection', () => {
		assertLinter('All closed', parser, `a <- textConnection(A)
readLines(a, 2)
file <- file()
b <- textConnection(B)

close(a)
close(b)
close(file)`,
		'unclosed-connection',
		[]
		);
		assertLinter('Closed inline', parser, 'close(file("x"))',
			'unclosed-connection',
			[]
		);
		assertLinter('an unopened connection handed to a reader is opened and closed by it', parser, 'x <- readLines(file("a.txt"))',
			'unclosed-connection',
			[]
		);
		/* checked in R: `close("con")` fails, as it closes a string */
		assertLinter('a connection bound by a string is closed by its name', parser, '"con" <- file("a.txt")\nopen(con)',
			'unclosed-connection',
			[{ certainty: LintingResultCertainty.Certain, loc: [1, 10, 1, 22], quickFix: [{ type: 'replace', loc: [2, 10, 2, 9], description: 'Close the connection with `close(`con`)`', replacement: '\nclose(`con`)' }] }]
		);
		assertLinter('a connection opened explicitly stays open', parser, 'con <- file("a.txt")\nopen(con)',
			'unclosed-connection',
			[{ certainty: LintingResultCertainty.Certain, loc: [1, 8, 1, 20], quickFix: [{ type: 'replace', loc: [2, 10, 2, 9], description: 'Close the connection with `close(con)`', replacement: '\nclose(con)' }] }]
		);
		assertLinter('a reader does not close an opened connection', parser, 'con <- file("a.txt")\nopen(con)\nx <- readLines(con)',
			'unclosed-connection',
			[{ certainty: LintingResultCertainty.Certain, loc: [1, 8, 1, 20], quickFix: [{ type: 'replace', loc: [3, 20, 3, 19], description: 'Close the connection with `close(con)`', replacement: '\nclose(con)' }] }]
		);
		assertLinter('a connection opened on creation stays open', parser, 'x <- readLines(file("a.txt", open = "r"))',
			'unclosed-connection',
			[{ certainty: LintingResultCertainty.Certain, loc: [1, 16, 1, 40] }]
		);
		assertLinter('an unopened connection handed to a writer is opened and closed by it', parser, 'writeLines("a", file("o.txt"))\nwrite.table(data.frame(a = 1), file = pipe("cat"))',
			'unclosed-connection',
			[]
		);
		assertLinter('close.connection closes', parser, 'con <- file("a.txt")\nx <- readLines(con)\nclose.connection(con)',
			'unclosed-connection',
			[]
		);
		assertLinter('close.connection of another connection leaves the opened one open', parser, 'con <- file("a.txt")\nopen(con)\nother <- file("b.txt")\nclose.connection(other)',
			'unclosed-connection',
			[{ certainty: LintingResultCertainty.Certain, loc: [1, 8, 1, 20], quickFix: [{ type: 'replace', loc: [2, 10, 2, 9], description: 'Close the connection with `close(con)`', replacement: '\nclose(con)' }] }]
		);
		assertLinter('Never closed', parser, 'a <- file("x")',
			'unclosed-connection',
			[{
				certainty: LintingResultCertainty.Certain,
				loc:       [1, 6, 1, 14],
				quickFix:  [{
					type:        'replace',
					loc:         [1, 15, 1, 14],
					description: 'Close the connection with `close(a)`',
					replacement: '\nclose(a)'
				}]
			}]
		);
		assertLinter('Closed after the loop using it', parser, 'con <- file("x")\nfor(i in 1:3) readLines(con)',
			'unclosed-connection',
			[{
				certainty: LintingResultCertainty.Certain,
				loc:       [1, 8, 1, 16],
				quickFix:  [{
					type:        'replace',
					loc:         [2, 29, 2, 28],
					description: 'Close the connection with `close(con)`',
					replacement: '\nclose(con)'
				}]
			}]
		);
		assertLinter('Closed after the last use', parser, `read <- function(){
	con <- file("x")
	readLines(con)
}`,
		'unclosed-connection',
		[{
			certainty: LintingResultCertainty.Certain,
			loc:       [2, 9, 2, 17],
			quickFix:  [{
				type:        'replace',
				loc:         [3, 16, 3, 15],
				description: 'Close the connection with `close(con)`',
				replacement: '\n close(con)'
			}]
		}]
		);
		assertLinter('Only one closed', parser, `a <- textConnection(AB)
b <- a
if(x){
	b <- textConnection(LETTERS)
	close(b)
	close(b)
}
t <- 2`,
		'unclosed-connection',
		[{
			certainty: LintingResultCertainty.Certain,
			loc:       [1, 6, 1, 23],
			quickFix:  [{
				type:        'replace',
				loc:         [2, 7, 2, 6],
				description: 'Close the connection with `close(a)`',
				replacement: '\nclose(a)'
			}]
		}]
		);
		assertLinter('Closed with new definer', parser, `a <- textConnection(AB)
b <- a
c <- b
close(c)`,
		'unclosed-connection',
		[]
		);
		assertLinter('Closed by a wrapper function', parser, `shut <- function(con) close(con)
a <- textConnection(AB)
shut(a)`,
		'unclosed-connection',
		[]
		);
		assertLinter('Opened by a wrapper function', parser, `make <- function() textConnection(AB)
a <- make()
close(a)`,
		'unclosed-connection',
		[]
		);
		assertLinter('Closed in both branches', parser, `a <- textConnection(AB)
if(x){
	close(a)
} else {
	close(a)
}`,
		'unclosed-connection',
		[]
		);
		assertLinter('Closed on exit', parser, `read <- function(){
	con <- file("x")
	on.exit(close(con))
	readLines(con)
}
read()`,
		'unclosed-connection',
		[]
		);
		assertLinter('Closed by withr', parser, `con <- withr::local_connection(file("x"))
readLines(con)`,
		'unclosed-connection',
		[]
		);
		assertLinter('Database connection closed', parser, `con <- DBI::dbConnect(drv)
DBI::dbDisconnect(con)`,
		'unclosed-connection',
		[]
		);
		assertLinter('Database connection left open', parser, 'con <- DBI::dbConnect(drv)',
			'unclosed-connection',
			[{
				certainty: LintingResultCertainty.Certain,
				loc:       [1, 8, 1, 26],
				quickFix:  [{
					type:        'replace',
					loc:         [1, 27, 1, 26],
					description: 'Close the connection with `close(con)`',
					replacement: '\nclose(con)'
				}]
			}]
		);
		assertLinter('Configured functions', parser, `a <- myOpen("x")
b <- myOpen("y")
myClose(a)`,
		'unclosed-connection',
		[{
			certainty: LintingResultCertainty.Certain,
			loc:       [2, 6, 2, 16],
			quickFix:  [{
				type:        'replace',
				loc:         [2, 17, 2, 16],
				description: 'Close the connection with `close(b)`',
				replacement: '\nclose(b)'
			}]
		}],
		undefined,
		{ openFns: ['myOpen'], closeFns: ['myClose'] }
		);
		assertLinter('Not necessarily closed', parser, `a <- textConnection(AB)
b <- textConnection(E)
if(x){
	close(a)
}
t <- 2
close(b)`,
		'unclosed-connection',
		[{
			certainty: LintingResultCertainty.Uncertain,
			loc:       [1, 6, 1, 23]
		}]
		);
		assertLinter('Opened conditionally, closed unconditionally', parser, `if(x){
	a <- textConnection(A)
}
close(a)`,
		'unclosed-connection',
		[]
		);
		assertLinter('Openend and closed in different branches', parser, `a <- 4+3
if(x){
	a <- textConnection(A)
	b <- textConnection(B)
}
t <- 34
if(x){
	close(a)
}
if(y){
	close(b)
}`,
		'unclosed-connection',
		[{
			certainty: LintingResultCertainty.Uncertain,
			loc:       [3, 7, 3, 23]
		},
		{
			certainty: LintingResultCertainty.Uncertain,
			loc:       [4, 7, 4, 23]
		}]
		);
		assertLinter('Nested branches - not necessarily closed', parser, `a <- 4+3
if(x){
	a <- textConnection(A)
	b <- textConnection(B)
	if(y){
	close(a)
	}
}`,
		'unclosed-connection',
		[{
			certainty: LintingResultCertainty.Uncertain,
			loc:       [3, 7, 3, 23]
		},
		{
			certainty: LintingResultCertainty.Certain,
			loc:       [4, 7, 4, 23],
			quickFix:  [{
				type:        'replace',
				loc:         [4, 24, 4, 23],
				description: 'Close the connection with `close(b)`',
				replacement: '\n close(b)'
			}]
		}]
		);
		assertLinter('Opened and closed within the loop', parser, `for(f in files){
	con <- file(f)
	readLines(con)
	close(con)
}`,
		'unclosed-connection',
		[]
		);
		assertLinter('Nested branches - not closed', parser, `if(x){
	a <- 4
	while(a > 0){
		b <- textConnection(A)
		readLines(b, 2)
		a <- a - 1
	}
	close(b)
} 
else {
	a <- textConnection(A)
	close(a)
}`,
		'unclosed-connection',
		[{
			certainty: LintingResultCertainty.Uncertain,
			loc:       [4, 8, 4, 24]
		}]
		);
	});
}));
