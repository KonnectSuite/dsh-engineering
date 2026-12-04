const TABLE = [
    ['Contacts and coils', 'UID= UIE='],
    ['Math', 'NEG=SD ABS=SD XPY=ABD LN=SD LOG=SD DEG=SD RAD=SD TOD=SD FRD=SD TRUNC=SD SIN=SD COS=SD TAN=SD ASN=SD ACS=SD ATN=SD '],
    ['Program control', 'BRK= NOP= TND='],
    ['Communications', 'MSG=K'],
];
const slot = (code) => {
    switch (code) {
        case 'A': return { name: 'Source A', kind: 'NUMBER' };
        case 'B': return { name: 'Source B', kind: 'NUMBER' };
        case 'S': return { name: 'Source', kind: 'NUMBER' };
        case 'D': return { name: 'Dest', kind: 'NUMBER', writable: true };
        case 'L': return { name: 'Length', kind: 'NUMBER' };
        case 'P': return { name: 'Position', kind: 'NUMBER' };
        case 'T': return { name: 'Timer', kind: 'TIMER' };
        case 'C': return { name: 'Counter', kind: 'COUNTER' };
        case 'K': return { name: 'Control', kind: 'ANY', writable: true, types: ['MESSAGE'] };
        case 'X': return { name: 'Expression', kind: 'EXPRESSION' };
        case 'R': return { name: 'Routine Name', kind: 'ROUTINE' };
        default: return { name: 'Tag', kind: 'BOOL' };
    }
};
export const MORE_INSTRUCTIONS = TABLE.flatMap(([category, list]) => list.trim().split(/\s+/u).filter(token => token !== '').map(token => {
    const [name, codes = ''] = token.split('=');
    return { name, category, slots: [...codes].map(slot) };
}));
