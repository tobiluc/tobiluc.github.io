
import {GridOptions, RevealGrid} from "../grid.ts";

document.addEventListener('DOMContentLoaded', async () => {
    const year = 2026;

    const grid = await RevealGrid.create({
        year: year,
        month: 'December',
        numDays: 24,
        containerSelector: '.grid-container',
        permutation: [
            14, 3, 21, 8, 19, 2, 11, 24,
            7, 16, 1, 13, 22, 5, 18, 10,
            23, 6, 15, 4, 20, 9, 12, 17
        ] 
    });

    grid.init();
});