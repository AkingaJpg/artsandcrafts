let font, points;
let sliderRayCount, sliderRayLength;

// dvd
let eyeX, eyeY, eyeSpeedX, eyeSpeedY;

const minSpeed = 2;
const maxSpeed = 6;

/* function setup() {
  createCanvas(windowWidth, windowHeight);
  eyeX = width / 2;
  eyeY = height / 2;
  eyeSpeedX = random(minSpeed, maxSpeed) * (random() > 0.5 ? 1 : -1);
  eyeSpeedY = random(minSpeed,maxSpeed) * (random() > 0.5 ? 1 : -1);
} */

function setup() {
  createCanvas(windowWidth, windowHeight);
  eyeX = width / 2;
  eyeY = height / 2;
  eyeSpeedX = random(minSpeed, maxSpeed) * (random() > 0.5 ? 1 : -1);
  eyeSpeedY = random(minSpeed, maxSpeed) * (random() > 0.5 ? 1 : -1);
  sliderRayCount = createSlider(10, 800, 500);
  sliderRayCount.position(20, 20);
  sliderRayLength = createSlider(10, 300, 160);
  sliderRayLength.position(20, 60);
}

function draw() {
  background(5, 0, 0);
  drawRing();
  moveEyeDvd();
  drawEye(eyeX, eyeY);
}

function moveEyeDvd() {
  const cx = width / 2;
  const cy = height / 2;
  const ringRadius = 158;
  const eyeSize = 40;

  eyeX += eyeSpeedX;
  eyeY += eyeSpeedY;

  // bounce inside circle
  const dx = eyeX - cx;
  const dy = eyeY - cy;
  const dist = sqrt(dx * dx + dy * dy);

  if (dist + eyeSize > ringRadius) {
    // bounce
    const nx = dx / dist;
    const ny = dy / dist;
    const dot = eyeSpeedX * nx + eyeSpeedY * ny;
    eyeSpeedX -= nx * random(minSpeed, maxSpeed);// 2 * dot * nx;
    eyeSpeedY -= ny * random(minSpeed, maxSpeed);//2 * dot * ny;
    // push back inside
    eyeX = cx + nx * (ringRadius - eyeSize);
    eyeY = cy + ny * (ringRadius - eyeSize);
  }
}

function drawEye(x, y) {
  push();
  translate(x, y);

  // outer glow
  for (let r = 50; r > 0; r -= 2) {
    fill(255, map(r, 0, 50, 80, 20), 0, map(r, 0, 50, 60, 0));
    noStroke();
    ellipse(0, 0, r * 2, r);
  }

  // eye reflection
  fill(200, 150, 50);
  noStroke();
  ellipse(0, 0, 60, 30);

  // pupil
  fill(10, 0, 0);
  ellipse(0, 0, 10, 26);

  // iris flame color
  fill(255, 80, 0, 150);
  ellipse(0, 0, 30, 20);
  fill(10, 0, 0);
  ellipse(0, 0, 10, 26);

  // highlight
  fill(255, 220, 100, 180);
  ellipse(-8, -5, 8, 4);

  // flicker glow
  fill(255, random(50, 120), 0, random(30, 80));
  ellipse(0, 0, random(55, 75), random(25, 35));

  pop();
}

function drawRing() {
  const cx = width / 2;
  const cy = height / 2;
  const ringRadius = 180;
  const inscription = 'One Ring to rule them all, One Ring to find them, One Ring to bring them all, and in the darkness bind them ';

  /* // sun rays
  const rayCount = 500;
  for (let i = 0; i < rayCount; i++) {
    const angle = (TWO_PI / rayCount) * i + frameCount * 0.002;
    const rayStart = ringRadius + 10;
    const rayLength = random(30, 160);
    const alpha = random(80, 180);
    stroke(255, random(160, 220), 0, alpha);
    strokeWeight(random(0.5, 1.5));
    line(
      cx + cos(angle) * rayStart,
      cy + sin(angle) * rayStart,
      cx + cos(angle) * (rayStart + rayLength),
      cy + sin(angle) * (rayStart + rayLength)
    ); */

  const rayCount = sliderRayCount.value();
  for (let i = 0; i < rayCount; i++) {
    const angle = (TWO_PI / rayCount) * i + frameCount * 0.002;
    const rayStart = ringRadius + 10;
    const rayLength = random(30, sliderRayLength.value());
    const alpha = random(80, 180);
    stroke(255, random(160, 220), 0, alpha);
    strokeWeight(random(0.5, 1.5));
    line(
      cx + cos(angle) * rayStart,
      cy + sin(angle) * rayStart,
      cx + cos(angle) * (rayStart + rayLength),
      cy + sin(angle) * (rayStart + rayLength)
    );
  }
  //}

  // glowy 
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
  //textFont("Comic Sans MS");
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

  // inner blackness
  fill(5, 0, 0);
  noStroke();
  ellipse(cx, cy, ringRadius * 2 - 22, ringRadius * 2 - 22);
}