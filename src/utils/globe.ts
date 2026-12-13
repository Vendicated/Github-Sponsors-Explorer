import positions from "../assets/countryPositions.json";
import land from "../assets/land.txt?raw";

const radians = Math.PI / 180;

// Natural Earth 1:50m map units. Each row samples a latitude from west to east,
// with fewer samples near the poles to keep dots evenly spaced.
const rows = land.trim().split(/\r?\n/);
const coordinates: Record<string, number[]> = positions;

export function countryPosition(code: string) {
    const position = coordinates[code];
    if (position) {
        const [longitude, latitude] = position;
        return { longitude, latitude };
    }
}

type Angles = { longitude: number; latitude: number };

export function spherePoint({ longitude, latitude }: Angles) {
    const radius = Math.cos(latitude * radians);
    return {
        x: radius * Math.sin(longitude * radians),
        y: Math.sin(latitude * radians),
        z: radius * Math.cos(longitude * radians),
    };
}

const dots = rows.flatMap((row, i) => {
    const latitude = 90 - ((i + 0.5) / rows.length) * 180;
    const points = [];
    for (let j = 0; j < row.length; j++) {
        if (row[j] === "#") {
            const longitude = ((j + 0.5) / row.length) * 360 - 180;
            points.push(spherePoint({ longitude, latitude }));
        }
    }
    return points;
});

export function projection({ longitude, latitude }: Angles, radius: number) {
    const sinLon = Math.sin(longitude * radians);
    const cosLon = Math.cos(longitude * radians);
    const sinLat = Math.sin(latitude * radians);
    const cosLat = Math.cos(latitude * radians);

    return ({ x, y, z }: ReturnType<typeof spherePoint>) => {
        const depth = x * sinLon + z * cosLon;
        return {
            x: radius * (1 + x * cosLon - z * sinLon),
            y: radius * (1 - y * cosLat + depth * sinLat),
            z: y * sinLat + depth * cosLat,
        };
    };
}

export function drawLand(
    canvas: HTMLCanvasElement,
    project: ReturnType<typeof projection>,
    size: number,
) {
    const context = canvas.getContext("2d")!;
    const scale = canvas.width / size;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, size, size);

    context.fillStyle = "#7094bf";
    context.beginPath();
    for (const point of dots) {
        const { x, y, z } = project(point);
        if (z <= 0) {
            continue;
        }
        const radius = size * 0.0036 * Math.sqrt(z);
        context.moveTo(x + radius, y);
        context.arc(x, y, radius, 0, Math.PI * 2);
    }
    context.fill();
}
