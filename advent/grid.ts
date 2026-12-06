export interface AdventData {
    [day: string]: string;
}

// Path must be relative here!
const adventFiles = import.meta.glob('../src/advent/*.json', {
    import: 'default'
});

export async function loadImageData(year: number): Promise<AdventData> {
    const key = `../src/advent/${year}.json`;
    const loader = adventFiles[key];
    if (!loader) {
        throw new Error(`No image data found for year ${year}`);
    }
    return await loader() as AdventData;
}

export interface GridOptions {
    year: number;
    month: string;
    numDays: number;
    containerSelector: string;
    permutation: number[];
}

export class RevealGrid {
    private options: GridOptions;
    private container: HTMLElement | null;
    private adventData:AdventData;

    private constructor(options: GridOptions, adventData:AdventData)
    {
        this.options = options;
        this.container = document.querySelector(options.containerSelector);

        if (!this.container) {
            throw new Error(`Element ${options.containerSelector} not found.`);
        }

        this.adventData = adventData;
    }

    static async create(options: GridOptions): Promise<RevealGrid> {
        const adventData = await loadImageData(options.year);
        return new RevealGrid(options, adventData);
    }

    public init(): void {
        if (!this.container) return;

        this.container.innerHTML = '';

        for (let i = 1; i <= this.options.numDays; ++i) {
            const day = this.options.permutation[i - 1];

            const cell = document.createElement('div');
            cell.classList.add('grid-cell');
            cell.dataset.id = day.toString();

            // Image layer (behind the door)
            const imageLayer = document.createElement('div');
            imageLayer.classList.add('grid-cell-image-layer');

            // Door layer (in front)
            const door = document.createElement('div');
            door.classList.add('grid-cell-door');

            // Day number
            const label = document.createElement('span');
            label.classList.add('grid-cell-label');
            label.innerText = day.toString();

            door.appendChild(label);

            cell.appendChild(imageLayer);
            cell.appendChild(door);

            // Toggle reveal state on click
            cell.addEventListener('click', () => {
                this.revealIfAllowed(day);
            });

            this.container.appendChild(cell);
        }

        this.checkCache();
    }

    public getCell(dayId: number | string): HTMLElement | null {
        return this.container?.querySelector(
            `[data-id="${dayId}"]`
        ) || null;
    }

    public revealIfAllowed(day: number): void {
        const cell = this.getCell(day);

        if (!cell || !this.dayIsAllowed(day)) {
            return;
        }

        if (cell.classList.contains('revealed')) {
            return;
        }

        const imageLayer = cell.querySelector(
            '.grid-cell-image-layer'
        ) as HTMLElement | null;

        if (!imageLayer) return;

        const img = document.createElement('img');
        const imageData = this.adventData?.[day.toString()];

        if (!imageData) {
            console.error(`Image not found for day ${day}, year ${this.options.year}`);
            return;
        }

        img.src = imageData;
        img.alt = `Advent day ${day}`;
        img.classList.add('grid-cell-image');
        img.draggable = false;

        // Only open the door once the image has loaded
        img.onload = () => {
            cell.classList.add('revealed');
            this.addRevealedToCache(day);
        };

        img.onerror = () => {
            cell.classList.add('image-error');
        };

        imageLayer.appendChild(img);
    }

    protected checkCache(): void {
        const bitString = this.getRevealedCache();

        [...bitString].forEach((char, index) => {
            if (char !== '0') {
                this.revealIfAllowed(index + 1);
            }
        });

        localStorage.setItem(
            this.getCacheKey(),
            bitString
        );
    }

    protected getCacheKey(): string {
        return `advent-revealed-${this.options.year}`;
    }

    protected getRevealedCache(): string {
        return localStorage.getItem(this.getCacheKey())
            || '0'.repeat(this.options.numDays);
    }

    protected addRevealedToCache(day: number): void {
        let bitString = this.getRevealedCache();

        if (this.dayIsAllowed(day)) {
            bitString =
                bitString.substring(0, day - 1)
                + '1'
                + bitString.substring(day);
        }

        localStorage.setItem(this.getCacheKey(), bitString);
    }

    protected dayIsAllowed(day: number): boolean {
        const todayDate = new Date();

        const cellDate = new Date(
            `${this.options.month} ${day}, ${this.options.year}`
        );

        // Allow the day starting at midnight
        cellDate.setHours(0, 0, 0, 0);
        todayDate.setHours(0, 0, 0, 0);

        return cellDate <= todayDate;
    }
}
