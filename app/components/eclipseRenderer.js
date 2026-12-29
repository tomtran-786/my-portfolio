// Procedural 3D Solar Eclipse renderer & particle vortex engine for ThemeToggle.
// Inspired by the interactive 3D eclipse toggle at togglesergi.framer.website:
// - Recessed pill track with realistic inner shadow & dynamic sunlit wall bounce
// - Fixed glowing sun sphere in the right slot that shifts to amber crescent & corona
// - Sliding 3D-shaded cratered moon sphere with real-time directional lighting from the sun
// - Overflowing spiral particle vortex burst during eclipse transitions

const MOON_TEX_SIZE = 96

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

// Deterministic 3D value noise for realistic lunar maria & regolith grain
function hash3(ix, iy, iz) {
  let n = (ix * 374761393 + iy * 668265263 + iz * 2147483647) | 0
  n = (n ^ (n >> 13)) * 1274126177
  n = n ^ (n >> 16)
  return (n >>> 0) / 4294967295
}

function valueNoise3D(x, y, z) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const iz = Math.floor(z)
  const fx = x - ix
  const fy = y - iy
  const fz = z - iz
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const uz = fz * fz * (3 - 2 * fz)

  const c000 = hash3(ix, iy, iz)
  const c100 = hash3(ix + 1, iy, iz)
  const c010 = hash3(ix, iy + 1, iz)
  const c110 = hash3(ix + 1, iy + 1, iz)
  const c001 = hash3(ix, iy, iz + 1)
  const c101 = hash3(ix + 1, iy, iz + 1)
  const c011 = hash3(ix, iy + 1, iz + 1)
  const c111 = hash3(ix + 1, iy + 1, iz + 1)

  const x00 = lerp(c000, c100, ux)
  const x10 = lerp(c010, c110, ux)
  const x01 = lerp(c001, c101, ux)
  const x11 = lerp(c011, c111, ux)
  const y0 = lerp(x00, x10, uy)
  const y1 = lerp(x01, x11, uy)
  return lerp(y0, y1, uz)
}

function fbm3D(x, y, z) {
  let sum = 0
  let amp = 0.52
  let freq = 1
  for (let i = 0; i < 4; i++) {
    sum += amp * valueNoise3D(x * freq, y * freq, z * freq)
    freq *= 2.08
    amp *= 0.48
  }
  return sum
}

// Hand-balanced lunar craters (u, v in sphere projection [-1, 1], radius, depth)
const CRATERS = [
  // Hero craters near terminator and right sunlit hemisphere
  { u: 0.44, v: -0.28, r: 0.16, d: 0.95 },
  { u: -0.28, v: 0.14, r: 0.18, d: 0.85 },
  { u: 0.12, v: 0.46, r: 0.14, d: 0.8 },
  { u: -0.46, v: -0.34, r: 0.15, d: 0.72 },
  { u: 0.56, v: 0.24, r: 0.11, d: 0.82 },
  // Medium craters
  { u: 0.18, v: -0.52, r: 0.10, d: 0.7 },
  { u: -0.10, v: -0.18, r: 0.11, d: 0.62 },
  { u: -0.58, v: 0.26, r: 0.10, d: 0.65 },
  { u: 0.30, v: 0.10, r: 0.095, d: 0.75 },
  { u: -0.24, v: 0.56, r: 0.10, d: 0.68 },
  { u: 0.02, v: 0.18, r: 0.085, d: 0.6 },
  { u: 0.62, v: -0.06, r: 0.085, d: 0.72 },
  // Micro craters for lunar tactile texture
  { u: -0.36, v: -0.06, r: 0.065, d: 0.55 },
  { u: 0.24, v: -0.18, r: 0.06, d: 0.58 },
  { u: 0.44, v: 0.48, r: 0.07, d: 0.6 },
  { u: -0.06, v: -0.48, r: 0.065, d: 0.52 },
  { u: -0.52, v: -0.02, r: 0.06, d: 0.52 },
  { u: 0.08, v: -0.04, r: 0.055, d: 0.5 },
  { u: -0.16, v: 0.34, r: 0.06, d: 0.54 },
  { u: 0.46, v: -0.52, r: 0.065, d: 0.56 },
  { u: -0.66, v: -0.22, r: 0.065, d: 0.55 },
  { u: 0.38, v: 0.30, r: 0.05, d: 0.5 },
]

// Subtle background stars inside the recessed dark pill track
const TRACK_STARS = [
  { x: 0.11, y: 0.25, r: 0.9, phase: 0.4, warm: false },
  { x: 0.19, y: 0.68, r: 1.15, phase: 1.9, warm: true },
  { x: 0.26, y: 0.34, r: 0.75, phase: 3.1, warm: false },
  { x: 0.33, y: 0.76, r: 0.85, phase: 4.4, warm: false },
  { x: 0.39, y: 0.24, r: 1.05, phase: 2.6, warm: true },
  { x: 0.45, y: 0.55, r: 0.75, phase: 5.2, warm: false },
  { x: 0.51, y: 0.28, r: 0.8, phase: 0.9, warm: false },
  { x: 0.15, y: 0.48, r: 0.7, phase: 3.8, warm: true },
  { x: 0.29, y: 0.53, r: 0.65, phase: 1.2, warm: false },
  { x: 0.48, y: 0.78, r: 0.85, phase: 4.9, warm: false },
]

let cachedMoonSurface = null

// Pre-computes a 96x96 3D sphere normal/albedo/AO map for the moon once per page load.
export function getMoonSurface() {
  if (cachedMoonSurface) return cachedMoonSurface

  const size = MOON_TEX_SIZE
  const count = size * size
  const height = new Float32Array(count)
  const albedo = new Float32Array(count)
  const ao = new Float32Array(count)
  const mask = new Float32Array(count)
  const baseNx = new Float32Array(count)
  const baseNy = new Float32Array(count)
  const baseNz = new Float32Array(count)

  const half = size * 0.5
  const invR = 1 / (half - 1.5)

  for (let py = 0; py < size; py++) {
    const v = (py + 0.5 - half) * invR
    for (let px = 0; px < size; px++) {
      const u = (px + 0.5 - half) * invR
      const idx = py * size + px
      const r2 = u * u + v * v

      // Soft 1.5px anti-aliased sphere limb
      const dist = Math.sqrt(r2)
      const edgeAlpha = clamp((1.015 - dist) / 0.045, 0, 1)
      mask[idx] = edgeAlpha
      if (edgeAlpha <= 0) continue

      const clampedR2 = Math.min(r2, 0.999)
      const nz = Math.sqrt(1 - clampedR2)
      baseNx[idx] = u
      baseNy[idx] = v
      baseNz[idx] = nz

      // Lunar maria (large organic dark basalt regions) + micro highland detail
      const mariaNoise = fbm3D(u * 2.15 + 3.4, v * 2.15 - 1.7, nz * 2.15 + 0.9)
      const fineNoise = fbm3D(u * 7.8 - 2.1, v * 7.8 + 4.3, nz * 7.8 + 2.7)
      const mariaMask = smoothstep(0.36, 0.64, mariaNoise)
      let surfaceAlbedo = lerp(0.56, 0.93, mariaMask) + (fineNoise - 0.5) * 0.14

      let h = (mariaNoise - 0.5) * 0.22 + (fineNoise - 0.5) * 0.12
      let occ = 1.0

      // Concave crater bowls + gently raised outer rims
      for (let c = 0; c < CRATERS.length; c++) {
        const cr = CRATERS[c]
        const du = u - cr.u
        const dv = v - cr.v
        const d2 = du * du + dv * dv
        const maxR = cr.r * 1.48
        if (d2 > maxR * maxR) continue
        const d = Math.sqrt(d2) / cr.r

        if (d < 1.0) {
          // Smooth parabolic depression inside the crater
          const bowl = 1 - d * d
          h -= cr.d * 0.55 * bowl * bowl
          occ -= cr.d * 0.15 * bowl
          surfaceAlbedo -= cr.d * 0.07 * bowl
        }
        // Subtle raised crater lip around d ≈ 1.02
        const rimDelta = (d - 1.03) / 0.22
        const rim = Math.exp(-rimDelta * rimDelta)
        h += cr.d * 0.18 * rim
        surfaceAlbedo += cr.d * 0.05 * rim
      }

      height[idx] = h
      albedo[idx] = clamp(surfaceAlbedo, 0.38, 1.0)
      ao[idx] = clamp(occ, 0.65, 1.0)
    }
  }

  // Perturb base sphere normals using heightfield central differences
  const nxArr = new Float32Array(count)
  const nyArr = new Float32Array(count)
  const nzArr = new Float32Array(count)
  const bumpStrength = 2.6

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const idx = py * size + px
      if (mask[idx] <= 0) continue

      const left = px > 0 ? height[idx - 1] : height[idx]
      const right = px < size - 1 ? height[idx + 1] : height[idx]
      const up = py > 0 ? height[idx - size] : height[idx]
      const down = py < size - 1 ? height[idx + size] : height[idx]

      const dhdu = (right - left) * bumpStrength
      const dhdv = (down - up) * bumpStrength

      let nx = baseNx[idx] - dhdu
      let ny = baseNy[idx] - dhdv
      let nz = baseNz[idx]
      const invLen = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz)
      nxArr[idx] = nx * invLen
      nyArr[idx] = ny * invLen
      nzArr[idx] = nz * invLen
    }
  }

  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const imageData = ctx.createImageData(size, size)

  cachedMoonSurface = {
    size,
    mask,
    albedo,
    ao,
    nx: nxArr,
    ny: nyArr,
    nz: nzArr,
    baseNz,
    canvas,
    ctx,
    imageData,
    lastProgress: -1,
  }
  return cachedMoonSurface
}

// Shades the 3D cratered moon sphere in real time based on its relative position to the sun.
function renderShadedMoon(surface, progress) {
  // Skip recompute if progress hasn't moved perceptibly
  if (Math.abs(surface.lastProgress - progress) < 0.0015) {
    return surface.canvas
  }
  surface.lastProgress = progress

  const { size, mask, albedo, ao, nx, ny, nz, baseNz, ctx, imageData } = surface
  const data = imageData.data
  const p = clamp(progress, 0, 1)

  // Physical light vector from moon center toward fixed sun on the right:
  // At p=0 (light mode): sun illuminates right hemisphere from (+X, slight +Z).
  // As p->1 (eclipse): sun moves directly behind the moon (-Z), sweeping the terminator.
  const lxRaw = lerp(1.45, 0.0, smoothstep(0.0, 0.98, p))
  const lyRaw = lerp(-0.12, 0.0, p)
  const lzRaw = lerp(0.46, -1.25, Math.pow(p, 1.32))
  const lInv = 1 / Math.sqrt(lxRaw * lxRaw + lyRaw * lyRaw + lzRaw * lzRaw)
  const lx = lxRaw * lInv
  const ly = lyRaw * lInv
  const lz = lzRaw * lInv

  // Daylight ambient bounce drops smoothly into nocturnal earthshine during eclipse
  const dayFactor = 1 - smoothstep(0.08, 0.92, p)
  const eclipseFactor = smoothstep(0.58, 1.0, p)
  const partialWarmth = Math.sin(clamp((p - 0.15) / 0.85, 0, 1) * Math.PI)

  // Direct sunlight color warms from bright cream-white -> rich eclipse amber
  const sunR = lerp(255, 255, partialWarmth)
  const sunG = lerp(251, 206, partialWarmth)
  const sunB = lerp(234, 134, partialWarmth)

  // Ambient bounce color: soft alabaster daylight -> deep cosmic indigo-slate earthshine
  const ambR = lerp(34, 184, dayFactor)
  const ambG = lerp(37, 185, dayFactor)
  const ambB = lerp(49, 190, dayFactor)

  const ambStrength = lerp(0.88, 0.74, dayFactor)
  const sunStrength = lerp(1.08, 0.84, eclipseFactor)

  const total = size * size
  for (let i = 0; i < total; i++) {
    const a = mask[i]
    const off = i * 4
    if (a <= 0) {
      data[off + 3] = 0
      continue
    }

    const nX = nx[i]
    const nY = ny[i]
    const nZ = nz[i]
    const bZ = baseNz[i]
    const alb = albedo[i]
    const occ = ao[i]

    // Wrap-softened Lambertian diffuse for realistic matte lunar regolith (Lommel-Seeliger feel)
    const ndl = nX * lx + nY * ly + nZ * lz
    const diffuse = clamp((ndl + 0.14) / 1.14, 0, 1)
    const sunLit = Math.pow(diffuse, 1.12) * sunStrength

    // Soft top-left skylight fill in light mode so shadow side stays sculptural, not flat
    const skyFill = dayFactor * (0.24 + 0.24 * clamp(-nX * 0.45 - nY * 0.35 + nZ * 0.75, 0, 1))

    // Ambient + directional lunar lighting
    const baseAmb = (ambStrength * (0.3 + 0.56 * bZ) + skyFill) * occ
    let r = alb * (ambR * baseAmb + sunR * sunLit * (0.35 + 0.65 * occ))
    let g = alb * (ambG * baseAmb + sunG * sunLit * (0.35 + 0.65 * occ))
    let b = alb * (ambB * baseAmb + sunB * sunLit * (0.35 + 0.65 * occ))

    // Rim-backlighting along the limb facing the sun during partial eclipse
    const fresnel = Math.pow(1 - bZ, 3.4)
    const rightFacing = clamp(nX * 0.85 + 0.32, 0, 1)
    const partialRim = partialWarmth * fresnel * rightFacing * 1.45
    r += 255 * partialRim
    g += 210 * partialRim
    b += 135 * partialRim

    // Full circumferential pearlescent corona rim at totality (dark mode)
    if (eclipseFactor > 0.01) {
      const coronaRim = Math.pow(1 - bZ, 4.2) * eclipseFactor * 1.2
      r += 255 * coronaRim
      g += 245 * coronaRim
      b += 222 * coronaRim
    }

    // Gentle soft-clip tone mapping so highlights look luminous, never harshly blown out
    data[off] = clamp(Math.round(r), 0, 255)
    data[off + 1] = clamp(Math.round(g), 0, 255)
    data[off + 2] = clamp(Math.round(b), 0, 255)
    data[off + 3] = Math.round(a * 255)
  }

  ctx.putImageData(imageData, 0, 0)
  return surface.canvas
}

function tracePillPath(ctx, x, y, w, h, startNewPath = true) {
  const r = h * 0.5
  if (startNewPath) ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.arc(x + w - r, y + r, r, -Math.PI * 0.5, Math.PI * 0.5)
  ctx.lineTo(x + r, y + h)
  ctx.arc(x + r, y + r, r, Math.PI * 0.5, Math.PI * 1.5)
  ctx.closePath()
}

// Draws the entire pill track, sun, eclipse corona, stars, and 3D cratered moon into the toggle canvas.
export function drawEclipseToggle(ctx, width, height, progress, timeSec, reducedMotion) {
  const p = clamp(progress, 0, 1)
  const day = 1 - smoothstep(0.05, 0.92, p)
  const night = smoothstep(0.42, 1.0, p)

  ctx.clearRect(0, 0, width, height)

  const pad = 2
  const tw = width - pad * 2
  const th = height - pad * 2
  const cy = height * 0.5
  const leftSlotX = pad + th * 0.5
  const rightSlotX = pad + tw - th * 0.5
  const moonX = lerp(leftSlotX, rightSlotX, p)
  const sunR = th * 0.375
  const moonR = th * 0.392

  // 1. Recessed pill groove interior
  ctx.save()
  tracePillPath(ctx, pad, pad, tw, th, true)
  ctx.clip()

  const trackGrad = ctx.createLinearGradient(pad, pad, pad + tw, pad + th)
  const leftR = Math.round(lerp(17, 217, day))
  const leftG = Math.round(lerp(19, 213, day))
  const leftB = Math.round(lerp(26, 209, day))
  const rightR = Math.round(lerp(20, 245, day))
  const rightG = Math.round(lerp(22, 241, day))
  const rightB = Math.round(lerp(30, 232, day))
  trackGrad.addColorStop(0, `rgb(${leftR}, ${leftG}, ${leftB})`)
  trackGrad.addColorStop(1, `rgb(${rightR}, ${rightG}, ${rightB})`)
  ctx.fillStyle = trackGrad
  ctx.fillRect(pad, pad, tw, th)

  // Warm sunlight bounce spilled onto the right wall & floor of the light track
  const bounceAlpha = (1 - smoothstep(0.55, 0.98, p)) * 0.72
  if (bounceAlpha > 0.01) {
    const bounce = ctx.createRadialGradient(
      rightSlotX,
      cy,
      sunR * 0.35,
      rightSlotX,
      cy,
      th * 1.25
    )
    bounce.addColorStop(0, `rgba(255, 246, 204, ${bounceAlpha})`)
    bounce.addColorStop(0.55, `rgba(255, 230, 152, ${bounceAlpha * 0.42})`)
    bounce.addColorStop(1, 'rgba(255, 224, 140, 0)')
    ctx.fillStyle = bounce
    ctx.fillRect(pad, pad, tw, th)
  }

  // Subtle ambient starfield inside the recessed dark track
  if (night > 0.02) {
    for (let i = 0; i < TRACK_STARS.length; i++) {
      const st = TRACK_STARS[i]
      const twinkle = reducedMotion
        ? 0.85
        : 0.6 + 0.4 * Math.sin(timeSec * 1.7 + st.phase)
      const alpha = night * twinkle * 0.82
      const sx = pad + st.x * tw
      const sy = pad + st.y * th
      ctx.fillStyle = st.warm
        ? `rgba(255, 238, 206, ${alpha})`
        : `rgba(218, 232, 255, ${alpha})`
      ctx.beginPath()
      ctx.arc(sx, sy, st.r, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // Carved inner ambient occlusion shadow along top-left groove wall
  // (Uses startNewPath=false so the outer rect + inner pill form a true evenodd cutout!)
  ctx.save()
  ctx.beginPath()
  ctx.rect(pad - 18, pad - 18, tw + 36, th + 36)
  tracePillPath(ctx, pad, pad, tw, th, false)
  ctx.shadowColor = `rgba(${Math.round(lerp(0, 86, day))}, ${Math.round(lerp(0, 78, day))}, ${Math.round(lerp(6, 70, day))}, ${lerp(0.74, 0.42, day)})`
  ctx.shadowBlur = 7.5
  ctx.shadowOffsetX = 1.6
  ctx.shadowOffsetY = 2.4
  ctx.fillStyle = '#000'
  ctx.fill('evenodd')
  ctx.restore()

  // 2. Solar Corona Halo (behind moon in right slot during & after totality)
  const coronaStrength = smoothstep(0.62, 1.0, p)
  if (coronaStrength > 0.01) {
    const pulse = reducedMotion ? 1 : 0.96 + 0.04 * Math.sin(timeSec * 2.1)
    const coronaOuter = moonR * 1.54 * pulse
    const corona = ctx.createRadialGradient(
      rightSlotX,
      cy,
      moonR * 0.88,
      rightSlotX,
      cy,
      coronaOuter
    )
    corona.addColorStop(0, `rgba(255, 252, 240, ${0.98 * coronaStrength})`)
    corona.addColorStop(0.26, `rgba(255, 236, 198, ${0.62 * coronaStrength})`)
    corona.addColorStop(0.62, `rgba(255, 206, 146, ${0.22 * coronaStrength})`)
    corona.addColorStop(1, 'rgba(255, 190, 120, 0)')
    ctx.fillStyle = corona
    ctx.beginPath()
    ctx.arc(rightSlotX, cy, coronaOuter, 0, Math.PI * 2)
    ctx.fill()
  }

  // 3. Luminous Sun Sphere (fixed in the right slot)
  const sunVisibility = 1 - smoothstep(0.95, 1.0, p)
  if (sunVisibility > 0.01) {
    const eclipseWarmth = smoothstep(0.25, 0.92, p)

    // Soft radiant solar halo
    const halo = ctx.createRadialGradient(
      rightSlotX,
      cy,
      sunR * 0.65,
      rightSlotX,
      cy,
      sunR * 1.48
    )
    halo.addColorStop(
      0,
      `rgba(255, ${Math.round(lerp(244, 196, eclipseWarmth))}, ${Math.round(lerp(178, 102, eclipseWarmth))}, ${0.62 * sunVisibility})`
    )
    halo.addColorStop(1, 'rgba(255, 200, 110, 0)')
    ctx.fillStyle = halo
    ctx.beginPath()
    ctx.arc(rightSlotX, cy, sunR * 1.48, 0, Math.PI * 2)
    ctx.fill()

    // Volumetric sun body
    const sunGrad = ctx.createRadialGradient(
      rightSlotX - sunR * 0.14,
      cy - sunR * 0.14,
      sunR * 0.08,
      rightSlotX,
      cy,
      sunR
    )
    sunGrad.addColorStop(0, '#FFFDF5')
    sunGrad.addColorStop(
      0.58,
      `rgb(255, ${Math.round(lerp(247, 214, eclipseWarmth))}, ${Math.round(lerp(202, 124, eclipseWarmth))})`
    )
    sunGrad.addColorStop(
      0.92,
      `rgb(${Math.round(lerp(252, 232, eclipseWarmth))}, ${Math.round(lerp(224, 134, eclipseWarmth))}, ${Math.round(lerp(138, 58, eclipseWarmth))})`
    )
    sunGrad.addColorStop(
      1,
      `rgba(${Math.round(lerp(248, 224, eclipseWarmth))}, ${Math.round(lerp(210, 116, eclipseWarmth))}, ${Math.round(lerp(112, 46, eclipseWarmth))}, ${0.92 * sunVisibility})`
    )

    ctx.save()
    ctx.globalAlpha = sunVisibility
    ctx.fillStyle = sunGrad
    ctx.beginPath()
    ctx.arc(rightSlotX, cy, sunR, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // 4. Soft Contact Shadow cast by the Moon onto the recessed floor (away from sun)
  const shadowStrength = (1 - smoothstep(0.45, 0.92, p)) * 0.28
  if (shadowStrength > 0.01) {
    const shX = moonX - 2.0
    const shY = cy + 1.8
    const shadowGrad = ctx.createRadialGradient(shX, shY, moonR * 0.45, shX, shY, moonR * 1.16)
    shadowGrad.addColorStop(0, `rgba(54, 48, 42, ${shadowStrength})`)
    shadowGrad.addColorStop(1, 'rgba(54, 48, 42, 0)')
    ctx.fillStyle = shadowGrad
    ctx.beginPath()
    ctx.arc(shX, shY, moonR * 1.16, 0, Math.PI * 2)
    ctx.fill()
  }

  // 5. Real-Time 3D Cratered Moon Sphere
  const moonSurface = getMoonSurface()
  const moonBitmap = renderShadedMoon(moonSurface, p)
  ctx.drawImage(moonBitmap, moonX - moonR, cy - moonR, moonR * 2, moonR * 2)

  // 6. Crisp Corona Rim Ring at Totality
  if (coronaStrength > 0.05) {
    ctx.save()
    ctx.strokeStyle = `rgba(255, 249, 232, ${0.86 * coronaStrength})`
    ctx.lineWidth = 1.2
    ctx.shadowColor = `rgba(255, 232, 185, ${0.9 * coronaStrength})`
    ctx.shadowBlur = 5.5
    ctx.beginPath()
    ctx.arc(rightSlotX, cy, moonR - 0.15, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }

  // 7. Diamond Ring Flare as the Moon locks onto / releases from the Sun
  const diamondWindow =
    smoothstep(0.74, 0.9, p) * (1 - smoothstep(0.92, 0.995, p))
  if (diamondWindow > 0.01) {
    const fx = rightSlotX - moonR * 0.96
    const fy = cy
    const flareR = moonR * 0.68 * diamondWindow

    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const flare = ctx.createRadialGradient(fx, fy, 0, fx, fy, flareR)
    flare.addColorStop(0, `rgba(255, 255, 255, ${0.98 * diamondWindow})`)
    flare.addColorStop(0.28, `rgba(255, 232, 162, ${0.82 * diamondWindow})`)
    flare.addColorStop(0.65, `rgba(255, 168, 76, ${0.38 * diamondWindow})`)
    flare.addColorStop(1, 'rgba(255, 140, 50, 0)')
    ctx.fillStyle = flare
    ctx.beginPath()
    ctx.arc(fx, fy, flareR, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  ctx.restore() // end pill clip

  // 8. Outer crisp bevel border so the pill sits cleanly on light, dark, and chalkboard navbars
  ctx.save()
  tracePillPath(ctx, pad + 0.5, pad + 0.5, tw - 1, th - 1, true)
  const borderGrad = ctx.createLinearGradient(pad, pad, pad + tw, pad + th)
  borderGrad.addColorStop(
    0,
    `rgba(${Math.round(lerp(178, 70, day))}, ${Math.round(lerp(198, 66, day))}, ${Math.round(lerp(232, 60, day))}, ${lerp(0.24, 0.22, day)})`
  )
  borderGrad.addColorStop(
    1,
    `rgba(${Math.round(lerp(255, 255, day))}, ${Math.round(lerp(240, 252, day))}, ${Math.round(lerp(214, 245, day))}, ${lerp(0.32, 0.9, day)})`
  )
  ctx.strokeStyle = borderGrad
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.restore()
}

// ============================================================================
// Overflowing Eclipse Particle Vortex System (rendered in a localized portal)
// ============================================================================

const DARK_PALETTE = [
  [255, 251, 232], // blazing white-gold core
  [255, 218, 106], // molten gold
  [255, 152, 66],  // fiery solar orange
  [242, 102, 118], // coral magenta
  [158, 106, 244], // cosmic violet tip
]

const LIGHT_PALETTE = [
  [255, 252, 232], // incandescent cream
  [255, 222, 122], // warm sunlit gold
  [248, 158, 68],  // amber solar flare
  [234, 120, 56],  // deep warm orange
]

export class EclipseVortexSystem {
  constructor() {
    this.particles = []
    this.flashAlpha = 0
    this.flashIsDark = true
  }

  get active() {
    return this.particles.length > 0 || this.flashAlpha > 0.01
  }

  triggerBurst(direction, moonRadius) {
    const toDark = direction === 'toDark'
    const count = toDark ? 210 : 135
    const palette = toDark ? DARK_PALETTE : LIGHT_PALETTE
    const swirlDir = toDark ? -1 : 1

    this.flashAlpha = toDark ? 1.0 : 0.72
    this.flashIsDark = toDark

    for (let i = 0; i < count; i++) {
      // Cluster slightly along 2 sweeping spiral arms like the Framer eclipse vortex
      const baseAngle = Math.random() * Math.PI * 2
      const armBias = Math.sin(baseAngle * 2) * 0.36
      const angle = baseAngle + armBias
      const r = moonRadius * (0.94 + Math.random() * 0.24)
      const radialSpeed = (toDark ? 42 : 30) + Math.random() * (toDark ? 94 : 68)
      const angularSpeed = swirlDir * (2.8 + Math.random() * 4.0)
      const maxLife = (toDark ? 0.66 : 0.5) + Math.random() * (toDark ? 0.5 : 0.34)
      const colorIdx = Math.min(
        palette.length - 1,
        Math.floor(Math.pow(Math.random(), 0.74) * palette.length)
      )

      const x = Math.cos(angle) * r
      const y = Math.sin(angle) * r

      this.particles.push({
        angle,
        r,
        vr: radialSpeed,
        omega: angularSpeed,
        x,
        y,
        px: x,
        py: y,
        life: 0,
        maxLife,
        width: 1.05 + Math.random() * 1.55,
        color: palette[colorIdx],
        tailScale: 1.7 + Math.random() * 1.7,
      })
    }
  }

  emitDragSpark(moonRadius, intensity) {
    const count = intensity > 0.65 ? 4 : 2
    for (let i = 0; i < count; i++) {
      const angle = Math.PI + (Math.random() - 0.5) * 2.2
      const r = moonRadius * (0.96 + Math.random() * 0.14)
      const x = Math.cos(angle) * r
      const y = Math.sin(angle) * r
      const color = DARK_PALETTE[Math.floor(Math.random() * 3)]
      this.particles.push({
        angle,
        r,
        vr: 22 + Math.random() * 52,
        omega: -2.4 - Math.random() * 2.8,
        x,
        y,
        px: x,
        py: y,
        life: 0,
        maxLife: 0.32 + Math.random() * 0.24,
        width: 0.8 + Math.random() * 1.1,
        color,
        tailScale: 1.3 + Math.random() * 1.1,
      })
    }
  }

  stepAndDraw(ctx, cx, cy, moonRadius, dt) {
    const clampedDt = Math.min(dt, 0.05)

    // Soft transient eclipse bloom halo extending outside the pill track
    if (this.flashAlpha > 0.01) {
      this.flashAlpha = Math.max(0, this.flashAlpha - clampedDt * 2.4)
      const glowR = moonRadius * (this.flashIsDark ? 3.2 : 2.6)
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      const glow = ctx.createRadialGradient(cx, cy, moonRadius * 0.75, cx, cy, glowR)
      glow.addColorStop(0, `rgba(255, 240, 195, ${this.flashAlpha * 0.38})`)
      glow.addColorStop(0.42, `rgba(255, 164, 72, ${this.flashAlpha * 0.2})`)
      glow.addColorStop(1, 'rgba(255, 120, 60, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(cx, cy, glowR, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    if (this.particles.length === 0) return

    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.lineCap = 'round'

    let writeIdx = 0
    for (let i = 0; i < this.particles.length; i++) {
      const pt = this.particles[i]
      pt.life += clampedDt
      if (pt.life >= pt.maxLife) continue

      const progress = pt.life / pt.maxLife
      const drag = Math.exp(-clampedDt * 2.35)
      pt.vr *= drag
      pt.omega *= Math.exp(-clampedDt * 1.35)

      pt.px = pt.x
      pt.py = pt.y
      pt.r += pt.vr * clampedDt
      pt.angle += pt.omega * clampedDt
      pt.x = Math.cos(pt.angle) * pt.r
      pt.y = Math.sin(pt.angle) * pt.r

      // Fade in crisply then taper smoothly out
      const alpha =
        smoothstep(0, 0.1, progress) * Math.pow(1 - progress, 1.45)

      // Motion-blurred elongated streak along velocity vector
      const dx = pt.x - pt.px
      const dy = pt.y - pt.py
      const tailX = cx + pt.x - dx * pt.tailScale
      const tailY = cy + pt.y - dy * pt.tailScale
      const headX = cx + pt.x
      const headY = cy + pt.y

      const [r, g, b] = pt.color
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 0.92})`
      ctx.lineWidth = pt.width * (1 - progress * 0.45)
      ctx.beginPath()
      ctx.moveTo(tailX, tailY)
      ctx.lineTo(headX, headY)
      ctx.stroke()

      this.particles[writeIdx++] = pt
    }
    this.particles.length = writeIdx
    ctx.restore()
  }
}
