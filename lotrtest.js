let font, points;
let eyeX, eyeY, eyeSpeedX, eyeSpeedY;
let fakeSliders = [];
const minSpeed = 2;
const maxSpeed = 6;
let sliderRayCount, sliderRayLength, sliderEyeSize;
let eyeRadius = 30;
let checkBurning;
let lightAngle = 0;

function setup() {
    createCanvas(windowWidth, windowHeight);
    eyeX = width / 2;
    eyeY = height / 2;
    eyeSpeedX = random(minSpeed, maxSpeed) * (random() > 0.5 ? 1 : -1);
    eyeSpeedY = random(minSpeed, maxSpeed) * (random() > 0.5 ? 1 : -1);

    sliderRayCount = createSlider(10, 200, 60);
    sliderRayCount.parent('slider-ray-count');

    sliderRayLength = createSlider(10, 300, 120);
    sliderRayLength.parent('slider-ray-length');

    sliderEyeSize = createSlider(10, 80, 30);
    sliderEyeSize.parent('slider-eye-size');

    checkBurning = createCheckbox('', false);
    checkBurning.parent('check-burning');
}

function draw() {
    background(5, 0, 0);
    drawRing();
    drawLighthouseLight(width / 2, height / 2, 180);
    moveEyeDvd();
    drawEye(eyeX, eyeY);
}

function drawLighthouseLight(cx, cy, ringRadius) {
    if (!checkBurning.checked()) return;

    lightAngle += 0.02;

    // attach to tower top
    const towerX = cx + ringRadius * 0.25 + 9;
    const towerY = cy + ringRadius * 0.05 - ringRadius * 0.4;
    const beamLength = max(width, height) * 1.5;

    // wobbly rotation — sine on y axis makes it tilt up/down unpredictably
    const wobbleX = sin(lightAngle * 1.3) * 0.4;
    const wobbleY = sin(lightAngle * 0.7) * 0.6 + cos(lightAngle * 1.1) * 0.3;
    const beamAngle = lightAngle + wobbleX;

    push();
    translate(towerX, towerY);
    rotate(beamAngle);

    // scale y to squish beam up/down based on wobble
    scale(1, 0.4 + abs(sin(lightAngle * 0.7)) * 0.6);

    for (let i = 0; i < 3; i++) {
        const spread = i * 0.04;
        beginShape();
        fill(255, 20 - i * 5, 0, 60 - i * 15);
        noStroke();
        vertex(0, 0);
        vertex(cos(-spread) * beamLength, sin(-spread) * beamLength);
        vertex(cos(spread) * beamLength, sin(spread) * beamLength);
        endShape(CLOSE);
    }

    // bright core
    fill(255, 80, 0, random(180, 255));
    noStroke();
    ellipse(0, 0, 10, 10);
    fill(255, 150, 50, random(100, 160));
    ellipse(0, 0, 20, 20);

    pop();
}

function buildFakeSliders(cx, cy, ringRadius, count, length) {
    fakeSliders = [];
    for (let i = 0; i < count; i++) {
        const angle = (TWO_PI / count) * i + frameCount * 0.002;
        const rayLen = random(length * 0.4, length);
        const startX = cx + cos(angle) * (ringRadius + 10);
        const startY = cy + sin(angle) * (ringRadius + 10);
        const endX = cx + cos(angle) * (ringRadius + 10 + rayLen);
        const endY = cy + sin(angle) * (ringRadius + 10 + rayLen);
        // thumb moves back and forth along ray using sine
        const thumbT = map(sin(frameCount * 0.03 + i * 0.7), -1, 1, 0.1, 0.85);
        const thumbX = lerp(startX, endX, thumbT);
        const thumbY = lerp(startY, endY, thumbT);
        fakeSliders.push({ startX, startY, endX, endY, angle, rayLen, thumbX, thumbY });
    }
}

function drawFakeSliders() {
    for (const s of fakeSliders) {
        push();
        translate(s.startX, s.startY);
        rotate(s.angle);
        const len = s.rayLen;

        // thin ray track
        stroke(180, 130, 0, 160);
        strokeWeight(1);
        noFill();
        line(0, 0, len, 0);

        // end tick
        stroke(180, 130, 0, 100);
        strokeWeight(1);
        line(len, -3, len, 3);

        // start tick
        line(0, -3, 0, 3);

        // thumb knob
        const thumbLocal = dist(s.startX, s.startY, s.thumbX, s.thumbY);
        fill(255, 210, 0);
        noStroke();
        rect(thumbLocal - 4, -4, 2, 8, 6);

        // knob center line
        fill(180, 140, 0);
        rect(thumbLocal - 1, -4, 2, 8, 1);

        pop();
    }
}

function moveEyeDvd() {
    const cx = width / 2;
    const cy = height / 2;
    const ringRadius = 158;

    // fluctuate eye size with sine + slider
    const baseSize = sliderEyeSize.value();
    eyeRadius = baseSize + sin(frameCount * 0.05) * (baseSize * 0.3);

    const eyeSize = eyeRadius + 10; // collision buffer

    eyeX += eyeSpeedX;
    eyeY += eyeSpeedY;

    const dx = eyeX - cx;
    const dy = eyeY - cy;
    const d = sqrt(dx * dx + dy * dy);

    if (d + eyeSize > ringRadius) {
        const nx = dx / d;
        const ny = dy / d;
        eyeSpeedX -= nx * random(minSpeed, maxSpeed);
        eyeSpeedY -= ny * random(minSpeed, maxSpeed);
        eyeX = cx + nx * (ringRadius - eyeSize);
        eyeY = cy + ny * (ringRadius - eyeSize);
    }

    for (const s of fakeSliders) {
        const dx2 = eyeX - s.thumbX;
        const dy2 = eyeY - s.thumbY;
        const dist2 = sqrt(dx2 * dx2 + dy2 * dy2);
        if (dist2 < eyeSize * 0.6) {
            eyeSpeedX *= -1;
            eyeSpeedY *= -1;
            eyeX += eyeSpeedX * 2;
            eyeY += eyeSpeedY * 2;
        }
    }
}

// bounce off slider thumbs
for (const s of fakeSliders) {
    const dx2 = eyeX - s.thumbX;
    const dy2 = eyeY - s.thumbY;
    const dist2 = sqrt(dx2 * dx2 + dy2 * dy2);
    if (dist2 < eyeSize * 0.6) {
        eyeSpeedX *= -1;
        eyeSpeedY *= -1;
        eyeX += eyeSpeedX * 2;
        eyeY += eyeSpeedY * 2;
    }
}


function drawEye(x, y) {
    push();
    translate(x, y);
    const er = eyeRadius;

    for (let r = er + 20; r > 0; r -= 2) {
        fill(255, map(r, 0, er + 20, 80, 20), 0, map(r, 0, er + 20, 60, 0));
        noStroke();
        ellipse(0, 0, r * 2, r);
    }
    fill(200, 150, 50);
    noStroke();
    ellipse(0, 0, er * 2, er);
    fill(10, 0, 0);
    ellipse(0, 0, er * 0.18, er * 0.87);
    fill(255, 80, 0, 150);
    ellipse(0, 0, er, er * 0.67);
    fill(10, 0, 0);
    ellipse(0, 0, er * 0.18, er * 0.87);
    fill(255, 220, 100, 180);
    ellipse(-er * 0.27, -er * 0.17, er * 0.13, er * 0.13);
    fill(255, random(50, 120), 0, random(30, 80));
    ellipse(0, 0, random(er * 1.8, er * 2.5), random(er * 0.8, er * 1.1));
    pop();
}

function drawRing() {
    const cx = width / 2;
    const cy = height / 2;
    const ringRadius = 180;
    const inscription = 'One Ring to rule them all, One Ring to find them, One Ring to bring them all, and in the darkness bind them ';

    const rayCount = sliderRayCount.value();
    const rayLength = sliderRayLength.value();
    buildFakeSliders(cx, cy, ringRadius, rayCount, rayLength);
    drawFakeSliders();

    // glow
    for (let r = ringRadius + 40; r > ringRadius - 40; r -= 2) {
        const alpha = map(r, ringRadius - 40, ringRadius + 40, 80, 0);
        stroke(255, map(r, ringRadius - 40, ringRadius + 40, 50, 150), 0, alpha);
        strokeWeight(1);
        noFill();
        ellipse(cx, cy, r * 2, r * 2);
    }

    // ring
    stroke(180, 140, 20);
    strokeWeight(18);
    noFill();
    ellipse(cx, cy, ringRadius * 2, ringRadius * 2);

    // ring edges
    stroke(120, 90, 10);
    strokeWeight(2);
    ellipse(cx, cy, ringRadius * 2 - 18, ringRadius * 2 - 18);
    stroke(220, 180, 40);
    strokeWeight(2);
    ellipse(cx, cy, ringRadius * 2 + 18, ringRadius * 2 + 18);

    // inscription
    const totalChars = inscription.length;
    const angleStep = TWO_PI / totalChars;
    const rotation = frameCount * 0.005;
    textAlign(CENTER, CENTER);
    textSize(13);
    textFont('Georgia');
    textStyle(ITALIC);

    for (let i = 0; i < totalChars; i++) {
        const angle = i * angleStep + rotation;
        const x = cx + cos(angle) * ringRadius;
        const y = cy + sin(angle) * ringRadius;
        push();
        translate(x, y);
        rotate(angle + HALF_PI);
        fill(255, 100, 0, 80);
        text(inscription[i], 2, 0);
        fill(255, 180, 0, 120);
        text(inscription[i], 1, 0);
        fill(255, 220, 50);
        text(inscription[i], 0, 0);
        pop();
    }

    // inner darkness
    fill(5, 0, 0);
    noStroke();
    ellipse(cx, cy, ringRadius * 2 - 22, ringRadius * 2 - 22);
    drawMordorScene(cx, cy, ringRadius - 11);
}

function drawMordorScene(cx, cy, ringRadius) {
    const r = ringRadius - 12; // stay inside ring

    // dark red sky gradient
    for (let y = cy - r; y < cy + r; y += 2) {
        const d = abs(y - cy);
        if (d > r) continue;
        const w = sqrt(r * r - d * d) * 2;
        const skyCol = map(y, cy - r, cy + r, 0, 1);
        fill(
            map(skyCol, 0, 1, 60, 5),
            map(skyCol, 0, 1, 5, 0),
            map(skyCol, 0, 1, 5, 0),
            255
        );
        noStroke();
        rect(cx - w / 2, y, w, 2);
    }

    // lava glow at horizon
    const horizon = cy + r * 0.3;
    for (let gr = 80; gr > 0; gr -= 2) {
        fill(255, map(gr, 0, 80, 20, 80), 0, map(gr, 0, 80, 40, 0));
        noStroke();
        ellipse(cx, horizon, gr * 3, gr * 0.8);
    }

    // lava pool
    fill(200, 60, 0);
    noStroke();
    ellipse(cx, horizon + 5, r * 1.2, 20);
    fill(255, 120, 0, 180);
    ellipse(cx, horizon + 3, r * 0.8, 12);
    fill(255, 200, 50, 120);
    ellipse(cx, horizon + 2, r * 0.4, 6);

    // clouds
    for (let c = 0; c < 6; c++) {
        const cx2 = cx + sin(frameCount * 0.01 + c * 1.3) * r * 0.5;
        const cy2 = cy - r * 0.4 + cos(frameCount * 0.008 + c * 0.9) * r * 0.15;
        const cw = random(40, 90);
        const ch = random(15, 35);
        // only draw if inside circle
        if (dist(cx2, cy2, cx, cy) < r - 20) {
            fill(80 + sin(frameCount * 0.02 + c) * 20, 10, 0, random(120, 180));
            noStroke();
            ellipse(cx2, cy2, cw, ch);
            fill(120, 20, 0, random(60, 100));
            ellipse(cx2 - 10, cy2 + 5, cw * 0.7, ch * 0.6);
        }
    }

    // mount doom silhouette
    fill(5, 0, 0);
    noStroke();
    // left slope
    triangle(
        cx - r * 0.6, horizon,
        cx, horizon - r * 0.55,
        cx + r * 0.6, horizon
    );
    // crater glow at top
    fill(255, 80, 0, 100);
    ellipse(cx, horizon - r * 0.55, 20, 10);
    fill(255, 150, 0, 60);
    ellipse(cx, horizon - r * 0.55, 35, 18);

    // barad-dur tower silhouette
    fill(5, 0, 0);
    noStroke();
    // main tower
    rect(cx + r * 0.25, horizon - r * 0.7, 18, r * 0.5);
    // tower top battlements
    rect(cx + r * 0.23, horizon - r * 0.72, 6, 10);
    rect(cx + r * 0.31, horizon - r * 0.72, 6, 10);
    rect(cx + r * 0.39, horizon - r * 0.72, 6, 10);
    // eye glow on tower top
    fill(255, 80, 0, random(100, 160));
    noStroke();
    ellipse(cx + r * 0.32, horizon - r * 0.68, 12, 6);

}