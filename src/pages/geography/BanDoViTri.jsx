import { useTranslation } from 'react-i18next';
import { KHUNG, TP_HCM, CAM_PU_CHIA, TINH_LAN_CAN } from './banDoViTri.data';

const { rong, cao, kinhDoTrai, viDoTren, moiDoVi, moiDoKinh } = KHUNG;

// Đổi kinh độ, vĩ độ ra toạ độ trên hình
const x = (kinhDo) => (kinhDo - kinhDoTrai) * moiDoKinh;
const y = (viDo) => (viDoTren - viDo) * moiDoVi;

const KINH_DO = [106, 107, 108];
const VI_DO = [11, 10, 9];

// Viền bản đồ chia từng nửa độ, đen trắng xen kẽ
const NUA_DO_NGANG = [105.5, 106, 106.5, 107, 107.5, 108];
const NUA_DO_DOC = [11.85, 11.5, 11, 10.5, 10, 9.5, 9, 8.5];

const TEN_TINH = [
  { ten: 'Tây Ninh', cho: [112, 98] },
  { ten: 'Đồng Nai', cho: [286, 66] },
  { ten: 'Lâm Đồng', cho: [470, 120] },
  { ten: 'Đồng Tháp', cho: [112, 288] },
  { ten: 'Vĩnh Long', cho: [160, 402] },
  { ten: 'Cần Thơ', cho: [58, 446] },
];

const LE = 34; // chỗ ghi số độ quanh bản đồ
const VIEN = 7;

export default function BanDoViTri() {
  const { t } = useTranslation();
  const nhan = (khoa) => t(`geography_page.location.${khoa}`);
  const namMuoiKm = (50 / 111) * moiDoVi;

  return (
    <svg
      className="vt-map-svg"
      viewBox={`${-LE} ${-LE} ${rong + LE + VIEN + 3} ${cao + LE + VIEN + 3}`}
      role="img"
      aria-label={nhan('map_label')}
    >
      <defs>
        <clipPath id="vt-map-khung">
          <rect width={rong} height={cao} />
        </clipPath>
      </defs>

      <g clipPath="url(#vt-map-khung)">
        <rect className="vt-map-bien" width={rong} height={cao} />
        <path className="vt-map-ngoai" d={CAM_PU_CHIA} />
        {Object.entries(TINH_LAN_CAN).map(([ten, d]) => (
          <path key={ten} className="vt-map-tinh" d={d} />
        ))}
        <path className="vt-map-tphcm" d={TP_HCM} />

        {KINH_DO.map((k) => (
          <line key={k} className="vt-map-luoi" x1={x(k)} x2={x(k)} y1={0} y2={cao} />
        ))}
        {VI_DO.map((v) => (
          <line key={v} className="vt-map-luoi" x1={0} x2={rong} y1={y(v)} y2={y(v)} />
        ))}
      </g>

      <g className="vt-map-ten">
        {TEN_TINH.map(({ ten, cho }) => (
          <text key={ten} x={cho[0]} y={cho[1]}>{ten}</text>
        ))}
        <text className="vt-map-ten-nuoc" x={66} y={166}>{nhan('map_cambodia')}</text>
        <text className="vt-map-ten-tphcm" x={236} y={146}>{nhan('highlight')}</text>
        <text className="vt-map-ten-bien" x={392} y={452}>{nhan('map_sea')}</text>
      </g>

      <g className="vt-map-diem">
        <circle cx={x(107.084)} cy={y(10.346)} r={4} />
        <text x={x(107.084) + 9} y={y(10.346) + 17}>Vũng Tàu</text>
        <text x={x(106.67) + 10} y={y(8.69) + 5}>Côn Đảo</text>
      </g>

      <g className="vt-map-tyle" transform={`translate(${rong - namMuoiKm - 26} ${cao - 28})`}>
        <path d={`M0 -7V0H${namMuoiKm}V-7M${namMuoiKm / 2} -5V0`} />
        <text x={namMuoiKm / 2} y={-13}>50 km</text>
      </g>
      <g className="vt-map-bac" transform={`translate(${rong - 38} 250)`}>
        <path d="M0 -26L8 0L0 -6L-8 0Z" />
        <text y={17}>{nhan('map_north')}</text>
      </g>

      <g className="vt-map-vien">
        <rect x={0} y={0} width={rong} height={cao} />
        <rect x={-VIEN} y={-VIEN} width={rong + 2 * VIEN} height={cao + 2 * VIEN} />
        {NUA_DO_NGANG.map((k, i) =>
          i % 2 === 0
            ? [-VIEN, cao].map((tren) => (
                <path key={`${k}-${tren}`} d={`M${x(k)} ${tren}H${Math.min(rong, x(k + 0.5))}V${tren + VIEN}H${x(k)}Z`} />
              ))
            : null
        )}
        {NUA_DO_DOC.map((v, i) =>
          i % 2 === 0
            ? [-VIEN, rong].map((trai) => (
                <path key={`${v}-${trai}`} d={`M${trai} ${y(v)}V${y(NUA_DO_DOC[i + 1])}H${trai + VIEN}V${y(v)}Z`} />
              ))
            : null
        )}
      </g>
      <g className="vt-map-do">
        {KINH_DO.map((k) => (
          <text key={k} x={x(k)} y={-VIEN - 7}>{`${k}°${nhan('map_east')}`}</text>
        ))}
        {VI_DO.map((v) => (
          <text key={v} transform={`translate(${-VIEN - 7} ${y(v)}) rotate(-90)`}>{`${v}°${nhan('map_north')}`}</text>
        ))}
      </g>
    </svg>
  );
}
