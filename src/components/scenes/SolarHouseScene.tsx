import React, { useMemo } from 'react';
import { createIsoProjector } from '../../utils/iso';
import { lerpHex, lerpRgba } from '../../utils/color';
import { PainterlyGround } from './PainterlyGround';

interface SolarHouseSceneProps {
  nightProgress: number;
  solarKw: number;
}

export const SolarHouseScene: React.FC<SolarHouseSceneProps> = ({
  nightProgress,
  solarKw,
}) => {
  const t = nightProgress;

  // Isometric projector calibrated to viewBox 400x430 (tall portrait card)
  // +x goes down-right (house length & driveway direction), +y goes down-left (front-left yard)
  const iso = useMemo(() => createIsoProjector(194, 212, 26), []);

  const ink = lerpHex('#1C3144', '#0D1326', t);
  const wallLight = lerpHex('#F4F8FC', '#37426E', t);
  const wallMid = lerpHex('#DCE8F4', '#2A3359', t);
  const wallShade = lerpHex('#C3D6E9', '#212848', t);
  const roofTrim = lerpHex('#C8DCF0', '#2E3963', t);
  const roofPlane = lerpHex('#D9E7F4', '#252E54', t);

  // Orange solar panels -> darken cleanly at night
  const panelFill = lerpHex('#FFA71A', '#26345C', t);
  const panelBright = lerpHex('#FFC04D', '#344678', t);
  const panelBorder = lerpHex('#C26100', '#16203D', t);

  // Blue door & windows (windows turn warm glowing amber at night)
  const doorBlue = lerpHex('#2563EB', '#1D4ED8', t);
  const windowFill = lerpHex('#C6DCF0', '#FCD34D', t);
  const windowGlow = Math.max(0, (t - 0.3) / 0.7);

  // Driveway & cast shadows
  const drivewayFill = lerpHex('#EBF1F6', '#333C5E', t);
  const drivewayEdge = lerpHex('#CBD8E6', '#232A45', t);
  const groundShadow = lerpRgba('#1A5E28', 0.34, '#080D1F', 0.56, t);

  // White EV
  const evTop = lerpHex('#FFFFFF', '#CBD5E1', t);
  const evSide = lerpHex('#DCE7F2', '#94A3B8', t);
  const evGlass = lerpHex('#1E3246', '#0F172A', t);

  // Trees (lush green crowns + crisp white Y-trunk matching reference)
  const treeLight = lerpHex('#58B957', '#225158', t);
  const treeMid = lerpHex('#3E9E46', '#183D45', t);
  const treeTrunk = lerpHex('#F8FAFC', '#CBD5E1', t);

  // House footprint: x in [-2.8, 1.8] (length 4.6 along down-right), y in [-1.5, 1.1] (width 2.6)
  const houseBox = iso.box(-2.8, -1.5, 0, 4.6, 2.6, 2.05);

  // Gable triangle on front-right (+x = 1.8) face
  const gableFront = iso.poly([
    [1.8, -1.5, 2.05],
    [1.8, 1.1, 2.05],
    [1.8, -0.2, 3.65],
  ]);

  // Pitched roof slopes with crisp overhanging eaves
  const roofFrontSlope = iso.poly([
    [-3.1, 1.32, 1.9],
    [2.1, 1.32, 1.9],
    [2.1, -0.2, 3.76],
    [-3.1, -0.2, 3.76],
  ]);
  const roofBackSlope = iso.poly([
    [-3.1, -1.72, 1.9],
    [2.1, -1.72, 1.9],
    [2.1, -0.2, 3.76],
    [-3.1, -0.2, 3.76],
  ]);
  // Crisp roof fascia thickness along right gable edge (+x = 2.1)
  const roofFasciaFront = iso.poly([
    [2.1, 1.32, 1.9],
    [2.1, -0.2, 3.76],
    [2.1, -0.2, 3.55],
    [2.1, 1.32, 1.72],
  ]);
  const roofFasciaBack = iso.poly([
    [2.1, -1.72, 1.9],
    [2.1, -0.2, 3.76],
    [2.1, -0.2, 3.55],
    [2.1, -1.72, 1.72],
  ]);
  // Front-left eave fascia edge
  const roofEaveLip = iso.poly([
    [-3.1, 1.32, 1.9],
    [2.1, 1.32, 1.9],
    [2.1, 1.32, 1.72],
    [-3.1, 1.32, 1.72],
  ]);

  // Helper on front-facing roof slope for the 6x2 bright orange solar panel grid
  const slopePt = (u: number, v: number, lift = 0.05): [number, number, number] => [
    -2.75 + u * 4.25,
    -0.02 + v * 1.14,
    3.55 - v * 1.4 + lift,
  ];

  const panels: { poly: string; glare: string }[] = [];
  const cols = 6;
  const rows = 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const u0 = c / cols;
      const u1 = (c + 1) / cols;
      const v0 = r / rows;
      const v1 = (r + 1) / rows;
      panels.push({
        poly: iso.poly([
          slopePt(u0, v0),
          slopePt(u1, v0),
          slopePt(u1, v1),
          slopePt(u0, v1),
        ]),
        glare: iso.poly([
          slopePt(u0, v0),
          slopePt(u1, v0),
          slopePt(u0 + (u1 - u0) * 0.45, v1),
          slopePt(u0, v1),
        ]),
      });
    }
  }

  // Paved white driveway exiting front-right garage (+x direction)
  const driveway = iso.poly([
    [1.8, -1.25, 0],
    [7.2, -1.25, 0],
    [7.2, 1.25, 0],
    [1.8, 1.25, 0],
  ]);

  // Wall-mounted home battery / EV charger on front-left (+y = 1.1) wall near right corner
  const wallCharger = iso.box(0.32, 1.1, 0.25, 0.82, 0.26, 1.05);
  const [boltCx, boltCy] = iso.pt(0.73, 1.37, 0.78);

  // White EV emerging from the right-hand garage bay onto the driveway (+x direction)
  const evBody = iso.box(1.35, -0.58, 0.16, 2.05, 1.28, 0.56);
  const evHood = iso.poly([
    [2.55, -0.56, 0.72],
    [3.4, -0.56, 0.56],
    [3.4, 0.68, 0.56],
    [2.55, 0.68, 0.72],
  ]);
  const evWindshield = iso.poly([
    [2.05, -0.48, 1.14],
    [2.05, 0.6, 1.14],
    [2.64, 0.64, 0.72],
    [2.64, -0.52, 0.72],
  ]);
  const evRoof = iso.poly([
    [1.45, -0.48, 1.14],
    [2.05, -0.48, 1.14],
    [2.05, 0.6, 1.14],
    [1.45, 0.6, 1.14],
  ]);
  const evSideGlass = iso.poly([
    [1.55, 0.7, 0.74],
    [2.54, 0.7, 0.74],
    [2.05, 0.6, 1.14],
    [1.55, 0.6, 1.14],
  ]);

  // Charging cable from wall charger around corner into EV side port
  const [cStartX, cStartY] = iso.pt(1.12, 1.28, 0.55);
  const [cMidX, cMidY] = iso.pt(1.78, 1.25, 0.12);
  const [cEndX, cEndY] = iso.pt(2.22, 0.72, 0.45);

  const [evWheelX, evWheelY] = iso.pt(2.85, 0.72, 0.2);

  // Solar brightness boost when producing kW
  const solarShine = solarKw > 0.2 ? 0.22 + (solarKw / 6.4) * 0.24 : 0;

  return (
    <div className="relative w-full h-full overflow-hidden">
      <PainterlyGround variant="solar" nightProgress={t} />

      <svg
        viewBox="0 0 400 430"
        className="relative w-full h-full block select-none"
        role="img"
        aria-label="Isometric modern home with orange rooftop solar panels, wall battery charger, and white electric vehicle parked in the driveway"
      >
        <defs>
          <radialGradient id="solarWinGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Paved Driveway */}
        <polygon points={driveway} fill={drivewayFill} />
        <polyline
          points={iso.poly([
            [1.8, 1.25, 0],
            [7.2, 1.25, 0],
          ])}
          fill="none"
          stroke={drivewayEdge}
          strokeWidth="2.2"
        />
        <polyline
          points={iso.poly([
            [1.8, -1.25, 0],
            [7.2, -1.25, 0],
          ])}
          fill="none"
          stroke={drivewayEdge}
          strokeWidth="2.2"
        />

        {/* Soft Cast Shadow beneath House & Trees */}
        <polygon
          points={iso.poly([
            [-2.95, -1.45, 0.01],
            [2.05, -1.45, 0.01],
            [2.05, 1.55, 0.01],
            [-2.95, 1.55, 0.01],
          ])}
          fill={groundShadow}
        />

        {/* Upper-right Deciduous Tree with Crisp White Y-Trunk (matching reference) */}
        <g>
          <ellipse cx={365} cy={176} rx={36} ry={17} fill={groundShadow} />
          {/* White Y-shaped trunk */}
          <path
            d="M 358 176 L 358 148 L 344 128 M 358 150 L 372 132"
            fill="none"
            stroke={ink}
            strokeWidth="11"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 358 176 L 358 148 L 344 128 M 358 150 L 372 132"
            fill="none"
            stroke={treeTrunk}
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Lush layered cloud crown */}
          <path
            d="M 332 132 C 314 126 306 104 318 86 C 324 72 342 64 358 68 C 368 54 394 52 412 68 C 424 84 422 114 404 128 C 392 138 370 142 354 136 C 344 138 338 136 332 132 Z"
            fill={treeMid}
            stroke={ink}
            strokeWidth="2.0"
            strokeLinejoin="round"
          />
          <path
            d="M 334 114 C 322 104 322 84 338 74 C 352 64 378 60 396 74 C 406 86 404 106 390 116 C 374 124 348 124 334 114 Z"
            fill={treeLight}
            opacity={0.78}
          />
          {/* Small bush beside trunk */}
          <path
            d="M 380 184 C 374 172 384 160 398 162 C 408 164 414 176 408 186 Z"
            fill={treeMid}
            stroke={ink}
            strokeWidth="1.8"
          />
        </g>

        {/* Main House Walls */}
        <g stroke={ink} strokeWidth="1.9" strokeLinejoin="round">
          <polygon points={houseBox.left} fill={wallLight} />
          <polygon points={houseBox.right} fill={wallMid} />
          <polygon points={gableFront} fill={wallMid} />
        </g>

        {/* Recessed Open Garage Interior on +x = 1.8 face */}
        <polygon
          points={iso.poly([
            [1.81, -0.92, 0],
            [1.81, 0.85, 0],
            [1.81, 0.85, 1.5],
            [1.81, -0.92, 1.5],
          ])}
          fill={lerpHex('#1E2E3F', '#0C1222', t)}
          stroke={ink}
          strokeWidth="1.8"
        />
        {/* Garage interior top bevel */}
        <polygon
          points={iso.poly([
            [1.81, -0.92, 1.28],
            [1.81, 0.85, 1.28],
            [1.81, 0.85, 1.5],
            [1.81, -0.92, 1.5],
          ])}
          fill={lerpHex('#334E68', '#162038', t)}
        />

        {/* Upper Gable Attic Window */}
        <polygon
          points={iso.poly([
            [1.82, -0.58, 2.06],
            [1.82, 0.22, 2.06],
            [1.82, 0.22, 2.66],
            [1.82, -0.58, 2.66],
          ])}
          fill={windowFill}
          stroke={ink}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Front-Left Wall Details: Royal Blue Door + Two Windows */}
        <g stroke={ink} strokeWidth="1.6" strokeLinejoin="round">
          {/* Blue Front Door */}
          <polygon
            points={iso.poly([
              [-2.5, 1.11, 0],
              [-1.78, 1.11, 0],
              [-1.78, 1.11, 1.28],
              [-2.5, 1.11, 1.28],
            ])}
            fill={doorBlue}
          />
          {/* Window 1 */}
          <polygon
            points={iso.poly([
              [-1.42, 1.11, 0.56],
              [-0.68, 1.11, 0.56],
              [-0.68, 1.11, 1.34],
              [-1.42, 1.11, 1.34],
            ])}
            fill={windowFill}
          />
          {/* Window 2 */}
          <polygon
            points={iso.poly([
              [-0.42, 1.11, 0.56],
              [0.24, 1.11, 0.56],
              [0.24, 1.11, 1.34],
              [-0.42, 1.11, 1.34],
            ])}
            fill={windowFill}
          />
        </g>

        {/* Warm Nighttime Window Spill Glow */}
        {windowGlow > 0.02 && (
          <g opacity={windowGlow}>
            <ellipse
              cx={iso.pt(-1.05, 1.15, 0.95)[0]}
              cy={iso.pt(-1.05, 1.15, 0.95)[1]}
              rx={28}
              ry={20}
              fill="url(#solarWinGlow)"
            />
            <ellipse
              cx={iso.pt(-0.08, 1.15, 0.95)[0]}
              cy={iso.pt(-0.08, 1.15, 0.95)[1]}
              rx={24}
              ry={18}
              fill="url(#solarWinGlow)"
            />
            <ellipse
              cx={iso.pt(1.85, -0.18, 2.36)[0]}
              cy={iso.pt(1.85, -0.18, 2.36)[1]}
              rx={22}
              ry={16}
              fill="url(#solarWinGlow)"
            />
          </g>
        )}

        {/* Wall-Mounted Battery & EV Charger Box with Lightning Icon */}
        <g stroke={ink} strokeWidth="1.65" strokeLinejoin="round">
          <polygon points={wallCharger.top} fill={wallLight} />
          <polygon points={wallCharger.right} fill={wallShade} />
          <polygon points={wallCharger.left} fill={wallLight} />
        </g>
        {/* Crisp Lightning Bolt Icon on Charger Face */}
        <path
          d={`M ${boltCx + 1.5} ${boltCy - 5.5} L ${boltCx - 3.2} ${boltCy + 0.5} L ${boltCx + 0.4} ${boltCy + 0.5} L ${boltCx - 1.5} ${boltCy + 6} L ${boltCx + 3.4} ${boltCy - 0.5} L ${boltCx - 0.2} ${boltCy - 0.5} Z`}
          fill={lerpHex('#1C3144', '#FBBF24', t)}
        />

        {/* Pitched Roof + Eave Fascia */}
        <g stroke={ink} strokeWidth="1.9" strokeLinejoin="round">
          <polygon points={roofBackSlope} fill={roofTrim} />
          <polygon points={roofFrontSlope} fill={roofPlane} />
          <polygon points={roofEaveLip} fill={roofTrim} />
          <polygon points={roofFasciaBack} fill={wallShade} />
          <polygon points={roofFasciaFront} fill={wallMid} />
        </g>

        {/* Bright Orange 6×2 Solar Panel Array */}
        <g>
          {panels.map((p, idx) => (
            <g key={idx}>
              <polygon
                points={p.poly}
                fill={panelFill}
                stroke={panelBorder}
                strokeWidth="1.35"
                strokeLinejoin="round"
              />
              <polygon points={p.glare} fill={panelBright} opacity={0.22 + solarShine} />
            </g>
          ))}
        </g>

        {/* EV Cast Shadow on Driveway */}
        <polygon
          points={iso.poly([
            [1.6, -0.62, 0.01],
            [3.6, -0.62, 0.01],
            [3.6, 0.82, 0.01],
            [1.6, 0.82, 0.01],
          ])}
          fill={lerpRgba('#64748B', 0.35, '#090D20', 0.62, t)}
        />

        {/* White EV Emerging from Garage */}
        <g stroke={ink} strokeWidth="1.75" strokeLinejoin="round">
          <polygon points={evBody.left} fill={evTop} />
          <polygon points={evBody.right} fill={evSide} />
          <polygon points={evHood} fill={evTop} />
          <polygon points={evWindshield} fill={evGlass} />
          <polygon points={evSideGlass} fill={evGlass} />
          <polygon points={evRoof} fill={evTop} />
          {/* Front Wheel */}
          <ellipse cx={evWheelX} cy={evWheelY} rx={6.4} ry={8.2} fill={ink} />
          <ellipse cx={evWheelX + 0.5} cy={evWheelY} rx={2.6} ry={3.5} fill="#CBD5E1" stroke="none" />
          {/* Headlights */}
          <polyline
            points={iso.poly([
              [3.42, -0.44, 0.42],
              [3.42, 0.54, 0.42],
            ])}
            fill="none"
            stroke={lerpHex('#93C5FD', '#FEF08A', t)}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>

        {/* Subtle warm EV headlight glow on driveway at night */}
        {windowGlow > 0.02 && (
          <ellipse
            cx={iso.pt(3.85, 0.05, 0.25)[0]}
            cy={iso.pt(3.85, 0.05, 0.25)[1]}
            rx={28}
            ry={14}
            fill="url(#solarWinGlow)"
            opacity={windowGlow * 0.72}
          />
        )}

        {/* Charging Cable linking Wall Charger to White EV */}
        <path
          d={`M ${cStartX} ${cStartY} Q ${cMidX} ${cMidY} ${cEndX} ${cEndY}`}
          fill="none"
          stroke={lerpHex('#1C3144', '#FBBF24', t * 0.65)}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
