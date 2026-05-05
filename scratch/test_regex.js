const block = "[1] ref 1 [2] ref 2 [3] ref 3";
const lines = block.split(/\s*(?=\[\d+\])/).map(line => `<p>${line.trim()}</p>`).join('');
console.log(lines);
