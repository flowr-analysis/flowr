import path from 'path';
import { template, writePage, committedNote } from './html-page';

const Target = path.join('wiki', 'stats', 'benchmark', 'index.html');

console.log(`  wrote ${Target} (${(writePage(Target, template('benchmark-template.html')) / 1024).toFixed(1)} kB${committedNote(Target)})`);
