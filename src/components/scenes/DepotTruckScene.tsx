import React, { useMemo } from 'react';
import { createIsoProjector } from '../../utils/iso';
import { lerpHex, lerpRgba } from '../../utils/color';
import { PainterlyGround } from './PainterlyGround';

interface DepotTruckSceneProps {
  nightProgress: number;
  chargePercent: number;
}

export const DepotTruckScene: React.FC<DepotTruckSceneProps> = ({
  nightProgress,
  chargePercent,
}) => {
  const t = nightProgress;

  // Isometric projector calibrated to viewBox 400x430
  // +x goes down-right (road & truck heading), +y goes down-left (grass foreground)
  const iso = useMemo(() => createIsoProjector(204, 204, 25), []);

  const ink = lerpHex('#1C3144', '#0C1226', t);
  const roadFill = lerpHex('#CBD5E1', '#28304D', t);
  const roadEdge = lerpHex('#E2E8F0', '#39456B', t);
  const laneMark = lerpHex('#F8FAFC', '#64748B', t);
  const groundShadow = lerpRgba('#1A5E28', 0.34, '#080D1F', 0.56, t);
  const roadShadow = lerpRgba('#475569', 0.36, '#090D20', 0.65, t);

  // White & Blue Charging Posts
  const postWhite = lerpHex('#F8FAFC', '#37426E', t);
  const postShade = lerpHex('#D4E2F0', '#273056', t);
  const postBlue = lerpHex('#2563EB', '#1D4ED8', t);
  const screenDark = lerpHex('#1E3A8A', '#0F172A', t);
  const chargeGlow = lerpHex('#38BDF8', '#FBBF24', t);

  // Royal Blue Electric Semi Tractor
  const cabTop = lerpHex('#3B82F6', '#3B82F6', t);
  const cabFront = lerpHex('#2563EB', '#2563EB', t);
  const cabSide = lerpHex('#1D4ED8', '#1E3A8A', t);
  const cabGlass = lerpHex('#1E3246', '#0F172A', t);
  const batteryWhite = lerpHex('#F4F8FC', '#CBD5E1', t);
  const batteryShade = lerpHex('#D2E0EE', '#94A3B8', t);

  // Trees
  const treeLight = lerpHex('#58B957', '#225158', t);
  const treeMid = lerpHex('#3E9E46', '#183D45', t);
  const treeTrunk = lerpHex('#F8FAFC', '#CBD5E1', t);

  // Diagonal asphalt roadway running from upper-left (-x) to lower-right (+x)
  const road = iso.poly([
    [-9.5, -2.15, 0],
    [9.5, -2.15, 0],
    [9.5, 2.25, 0],
    [-9.5, 2.25, 0],
  ]);

  // White raised curb pad for the charging posts on the upper-right (-y) side of the road
  const chargerPad = iso.box(-0.95, -2.55, 0, 5.15, 1.32, 0.18);

  // Left charging pedestal (behind cab)
  const leftPost = iso.box(-0.65, -2.32, 0.18, 0.88, 0.68, 2.35);
  // Central white power transformer box connecting the two pedestals
  const transformer = iso.box(0.25, -2.38, 0.18, 2.25, 0.72, 1.85);
  // Right charging pedestal (beside front of cab)
  const rightPost = iso.box(2.62, -2.28, 0.18, 0.96, 0.72, 2.55);

  // Blue Electric Semi-Truck Tractor Unit (heading down-right along +x)
  // Rear chassis frame (x: -2.85..-0.55)
  const rearChassis = iso.box(-2.85, -0.58, 0.44, 2.35, 1.72, 0.56);
  // White high-voltage battery module directly behind cab (x: -0.6..0.38)
  const batteryPack = iso.box(-0.62, -0.54, 0.44, 0.98, 1.66, 1.38);
  // Tall aero blue cab-over unit (x: 0.35..2.32)
  const cabLower = iso.box(0.35, -0.58, 0.44, 2.02, 1.74, 1.05);
  const cabUpper = iso.box(0.35, -0.56, 1.49, 1.88, 1.7, 1.38);

  // Sloped aero roof fairing on cab top
  const cabAeroRoof = iso.poly([
    [0.35, -0.56, 2.87],
    [1.68, -0.56, 3.05],
    [1.68, 1.14, 3.05],
    [0.35, 1.14, 2.87],
  ]);
  const cabAeroFront = iso.poly([
    [1.68, -0.56, 3.05],
    [2.23, -0.56, 2.65],
    [2.23, 1.14, 2.65],
    [1.68, 1.14, 3.05],
  ]);

  // Panoramic front windshield (+x = 2.24 face) & side window (+y = 1.15 face)
  const cabFrontWindshield = iso.poly([
    [2.24, -0.44, 1.56],
    [2.24, 1.02, 1.56],
    [2.24, 1.02, 2.48],
    [2.24, -0.44, 2.48],
  ]);
  const cabSideWindow = iso.poly([
    [0.95, 1.15, 1.62],
    [2.05, 1.15, 1.62],
    [2.05, 1.15, 2.46],
    [0.95, 1.15, 2.46],
  ]);

  // Fifth-wheel hitch plate center on rear chassis top
  const [hitchX, hitchY] = iso.pt(-1.72, 0.28, 1.01);

  // Lightning bolt center on white battery pack (+y face)
  const [boltX, boltY] = iso.pt(-0.14, 1.14, 1.12);

  // Tandem rear wheels + front steer wheel along +y visible side
  const wheelXs = [-2.25, -1.28, 1.48];

  // Active charge progress ratio on right & left charging post screens
  const chargeRatio = Math.max(0.12, Math.min(1, chargePercent / 100));

  // Headlight glow coordinates
  const [hl1x, hl1y] = iso.pt(2.38, 0.85, 0.82);
  const [hl2x, hl2y] = iso.pt(2.38, -0.25, 0.82);

  // Coiled charging cable hanging beside right pedestal
  const [cabPort1x, cabPort1y] = iso.pt(3.58, -1.78, 1.65);
  const [cabPort2x, cabPort2y] = iso.pt(3.58, -1.78, 0.72);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <PainterlyGround variant="depot" nightProgress={t} />

      <svg
        viewBox="0 0 400 430"
        className="relative w-full h-full block select-none"
        role="img"
        aria-label="Isometric blue electric semi-truck tractor parked beside white and blue fleet charging pedestals"
      >
        <defs>
          <radialGradient id="depotPostGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={chargeGlow} stopOpacity={0.28 + t * 0.48} />
            <stop offset="100%" stopColor={chargeGlow} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="semiHeadlight" x1="0" y1="0" x2="1" y2="0.55">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Isometric Concrete/Asphalt Roadway */}
        <polygon points={road} fill={roadFill} />
        <polyline
          points={iso.poly([
            [-9.5, -2.15, 0],
            [9.5, -2.15, 0],
          ])}
          fill="none"
          stroke={roadEdge}
          strokeWidth="2.4"
        />
        <polyline
          points={iso.poly([
            [-9.5, 2.25, 0],
            [9.5, 2.25, 0],
          ])}
          fill="none"
          stroke={roadEdge}
          strokeWidth="2.4"
        />

        {/* White Stall Marking Lines */}
        <polyline
          points={iso.poly([
            [-3.45, -1.55, 0],
            [-3.45, 1.9, 0],
          ])}
          fill="none"
          stroke={laneMark}
          strokeWidth="2.2"
          opacity={0.75}
        />
        <polyline
          points={iso.poly([
            [3.85, -1.55, 0],
            [3.85, 1.9, 0],
          ])}
          fill="none"
          stroke={laneMark}
          strokeWidth="2.2"
          opacity={0.75}
        />

        {/* Upper-right Tree with Crisp White Y-Trunk */}
        <g>
          <ellipse cx={352} cy={142} rx={26} ry={12} fill={groundShadow} />
          <path
            d="M 346 142 L 346 116 L 334 99 M 346 118 L 358 102"
            fill="none"
            stroke={ink}
            strokeWidth="9.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 346 142 L 346 116 L 334 99 M 346 118 L 358 102"
            fill="none"
            stroke={treeTrunk}
            strokeWidth="6.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 322 104 C 308 98 304 80 314 66 C 320 52 338 46 352 50 C 364 42 384 48 390 66 C 398 78 392 98 374 104 C 362 110 338 110 322 104 Z"
            fill={treeMid}
            stroke={ink}
            strokeWidth="1.95"
            strokeLinejoin="round"
          />
          <path
            d="M 324 92 C 316 82 320 66 334 58 C 348 52 368 54 378 66 C 384 76 380 90 366 96 C 350 100 332 98 324 92 Z"
            fill={treeLight}
            opacity={0.76}
          />
          {/* Small bush right edge */}
          <path
            d="M 366 150 C 360 138 370 128 384 130 C 394 132 400 144 392 152 Z"
            fill={treeMid}
            stroke={ink}
            strokeWidth="1.8"
          />
        </g>

        {/* Raised Concrete Charging Curb Pad */}
        <g stroke={ink} strokeWidth="1.7" strokeLinejoin="round">
          <polygon points={chargerPad.top} fill={postWhite} />
          <polygon points={chargerPad.left} fill={postShade} />
          <polygon points={chargerPad.right} fill={postShade} />
        </g>

        {/* Left Charging Pedestal */}
        <g>
          <circle
            cx={iso.pt(-0.2, -1.64, 1.55)[0]}
            cy={iso.pt(-0.2, -1.64, 1.55)[1]}
            r={28}
            fill="url(#depotPostGlow)"
          />
          <g stroke={ink} strokeWidth="1.8" strokeLinejoin="round">
            <polygon points={leftPost.top} fill={postWhite} />
            <polygon points={leftPost.right} fill={postShade} />
            <polygon points={leftPost.left} fill={postWhite} />
          </g>
          {/* Blue lower base accent */}
          <polygon
            points={iso.poly([
              [-0.65, -1.63, 0.18],
              [0.23, -1.63, 0.18],
              [0.23, -1.63, 0.72],
              [-0.65, -1.63, 0.72],
            ])}
            fill={postBlue}
            stroke={ink}
            strokeWidth="1.4"
          />
          {/* Vertical charge display screen */}
          <polygon
            points={iso.poly([
              [-0.48, -1.63, 1.05],
              [0.06, -1.63, 1.05],
              [0.06, -1.63, 2.22],
              [-0.48, -1.63, 2.22],
            ])}
            fill={screenDark}
          />
          <polygon
            points={iso.poly([
              [-0.42, -1.62, 1.12],
              [0.0, -1.62, 1.12],
              [0.0, -1.62, 1.12 + chargeRatio * 1.02],
              [-0.42, -1.62, 1.12 + chargeRatio * 1.02],
            ])}
            fill={chargeGlow}
          />
        </g>

        {/* Central White Transformer Cabinet */}
        <g stroke={ink} strokeWidth="1.75" strokeLinejoin="round">
          <polygon points={transformer.top} fill={postWhite} />
          <polygon points={transformer.right} fill={postShade} />
          <polygon points={transformer.left} fill={postWhite} />
        </g>

        {/* Right Charging Pedestal */}
        <g>
          <circle
            cx={iso.pt(3.1, -1.55, 1.65)[0]}
            cy={iso.pt(3.1, -1.55, 1.65)[1]}
            r={30}
            fill="url(#depotPostGlow)"
          />
          <g stroke={ink} strokeWidth="1.8" strokeLinejoin="round">
            <polygon points={rightPost.top} fill={postWhite} />
            <polygon points={rightPost.right} fill={postShade} />
            <polygon points={rightPost.left} fill={postWhite} />
          </g>
          {/* Blue lower base collar */}
          <polygon
            points={iso.poly([
              [2.62, -1.55, 0.18],
              [3.58, -1.55, 0.18],
              [3.58, -1.55, 0.78],
              [2.62, -1.55, 0.78],
            ])}
            fill={postBlue}
            stroke={ink}
            strokeWidth="1.4"
          />
          {/* Right pedestal display screen */}
          <polygon
            points={iso.poly([
              [2.82, -1.55, 1.15],
              [3.38, -1.55, 1.15],
              [3.38, -1.55, 2.38],
              [2.82, -1.55, 2.38],
            ])}
            fill={screenDark}
          />
          <polygon
            points={iso.poly([
              [2.88, -1.54, 1.22],
              [3.32, -1.54, 1.22],
              [3.32, -1.54, 1.22 + chargeRatio * 1.08],
              [2.88, -1.54, 1.22 + chargeRatio * 1.08],
            ])}
            fill={chargeGlow}
          />
          {/* Holstered heavy charging cable loop on right pedestal side */}
          <path
            d={`M ${cabPort1x} ${cabPort1y} C ${cabPort1x + 15} ${cabPort1y + 8}, ${cabPort2x + 16} ${cabPort2y - 6}, ${cabPort2x} ${cabPort2y}`}
            fill="none"
            stroke={lerpHex('#1C3144', '#FBBF24', t * 0.55)}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </g>

        {/* Truck Cast Shadow on Road */}
        <polygon
          points={iso.poly([
            [-3.0, -0.62, 0.01],
            [2.52, -0.62, 0.01],
            [2.52, 1.38, 0.01],
            [-3.0, 1.38, 0.01],
          ])}
          fill={roadShadow}
        />

        {/* Warm Headlight Cones at Night */}
        {t > 0.25 && (
          <g opacity={(t - 0.25) / 0.75}>
            <polygon
              points={`${hl1x},${hl1y} ${hl1x + 64},${hl1y + 24} ${hl1x + 48},${hl1y + 46}`}
              fill="url(#semiHeadlight)"
            />
            <polygon
              points={`${hl2x},${hl2y} ${hl2x + 60},${hl2y + 20} ${hl2x + 44},${hl2y + 40}`}
              fill="url(#semiHeadlight)"
            />
          </g>
        )}

        {/* Blue Semi Rear Chassis + Fifth-Wheel Hitch Plate */}
        <g stroke={ink} strokeWidth="1.85" strokeLinejoin="round">
          <polygon points={rearChassis.top} fill={cabTop} />
          <polygon points={rearChassis.right} fill={cabSide} />
          <polygon points={rearChassis.left} fill={cabFront} />
          {/* Round fifth-wheel hitch plate */}
          <ellipse
            cx={hitchX}
            cy={hitchY}
            rx={17}
            ry={10.5}
            fill={lerpHex('#E2E8F0', '#94A3B8', t)}
          />
          <ellipse
            cx={hitchX}
            cy={hitchY}
            rx={6}
            ry={3.6}
            fill={lerpHex('#94A3B8', '#475569', t)}
          />
        </g>

        {/* White Battery Pack Module Behind Cab with Lightning Emblem */}
        <g stroke={ink} strokeWidth="1.85" strokeLinejoin="round">
          <polygon points={batteryPack.top} fill={batteryWhite} />
          <polygon points={batteryPack.right} fill={batteryShade} />
          <polygon points={batteryPack.left} fill={batteryWhite} />
        </g>
        <path
          d={`M ${boltX + 1.8} ${boltY - 7} L ${boltX - 4.2} ${boltY + 0.8} L ${boltX + 0.4} ${boltY + 0.8} L ${boltX - 1.8} ${boltY + 7.5} L ${boltX + 4.4} ${boltY - 0.8} L ${boltX - 0.2} ${boltY - 0.8} Z`}
          fill={lerpHex('#1C3144', '#FBBF24', t)}
        />

        {/* Royal Blue Electric Semi Cab */}
        <g stroke={ink} strokeWidth="1.9" strokeLinejoin="round">
          <polygon points={cabLower.left} fill={cabFront} />
          <polygon points={cabLower.right} fill={cabSide} />
          <polygon points={cabUpper.left} fill={cabFront} />
          <polygon points={cabUpper.right} fill={cabSide} />
          <polygon points={cabAeroRoof} fill={cabTop} />
          <polygon points={cabAeroFront} fill={cabTop} />

          {/* Windows */}
          <polygon points={cabFrontWindshield} fill={cabGlass} />
          <polygon points={cabSideWindow} fill={cabGlass} />

          {/* Front grille & luminous headlight strip */}
          <polyline
            points={iso.poly([
              [2.38, -0.35, 1.15],
              [2.38, 0.92, 1.15],
            ])}
            fill="none"
            stroke={lerpHex('#93C5FD', '#FEF08A', t)}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <polyline
            points={iso.poly([
              [2.38, -0.35, 0.82],
              [2.38, 0.92, 0.82],
            ])}
            fill="none"
            stroke={lerpHex('#60A5FA', '#FDE68A', t)}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>

        {/* Semi-Truck Tandem Rear Wheels + Front Steer Wheel */}
        {wheelXs.map((wx, idx) => {
          const [cx, cy] = iso.pt(wx, 1.18, 0.46);
          return (
            <g key={idx}>
              <ellipse
                cx={cx}
                cy={cy}
                rx={10.5}
                ry={13.2}
                fill={ink}
                stroke={ink}
                strokeWidth="1.6"
              />
              <ellipse
                cx={cx - 0.8}
                cy={cy}
                rx={5.2}
                ry={6.8}
                fill={lerpHex('#CBD5E1', '#94A3B8', t)}
                stroke={ink}
                strokeWidth="1.2"
              />
              <ellipse cx={cx - 0.8} cy={cy} rx={1.9} ry={2.5} fill={ink} />
            </g>
          );
        })}
      </svg>
    </div>
  );
};
