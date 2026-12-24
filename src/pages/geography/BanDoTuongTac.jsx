import { useTranslation } from 'react-i18next';
import { KHUNG, TP_HCM, CAM_PU_CHIA, TINH_LAN_CAN } from './banDoViTri.data';

const { rong, cao, kinhDoTrai, viDoTren, moiDoVi, moiDoKinh } = KHUNG;

// Đổi [vĩ độ, kinh độ] ra điểm trên hình
const diem = ([viDo, kinhDo]) => [(kinhDo - kinhDoTrai) * moiDoKinh, (viDoTren - viDo) * moiDoVi];

// Nối các điểm thành đường cong mềm (Catmull-Rom)
const duongCong = (toaDo) => {
  const p = toaDo.map(diem);
  return p.slice(1).reduce((d, cuoi, i) => {
    const truoc = p[i - 1] ?? p[i];
    const dau = p[i];
    const sau = p[i + 2] ?? cuoi;
    const c1 = [dau[0] + (cuoi[0] - truoc[0]) / 6, dau[1] + (cuoi[1] - truoc[1]) / 6];
    const c2 = [cuoi[0] - (sau[0] - dau[0]) / 6, cuoi[1] - (sau[1] - dau[1]) / 6];
    return `${d}C${[...c1, ...c2, ...cuoi].map((n) => n.toFixed(1)).join(' ')}`;
  }, `M${p[0].map((n) => n.toFixed(1)).join(' ')}`);
};

// Sông và quốc lộ vẽ giản lược qua các mốc chính
const SONG_SAI_GON = duongCong([
  [11.4, 106.32], [11.32, 106.35], [11.16, 106.46], [10.98, 106.645], [10.9, 106.7], [10.82, 106.735], [10.775, 106.707], [10.748, 106.77],
]);
const SONG_DONG_NAI = duongCong([
  [11.42, 107.43], [11.37, 107.35], [11.2, 107.12], [11.1, 107.02], [11.06, 106.82], [10.95, 106.815], [10.86, 106.84], [10.78, 106.8], [10.748, 106.77], [10.66, 106.77], [10.5, 106.76], [10.39, 106.84],
]);
const QUOC_LO = [
  { so: 1, nhan: [402, 180], duong: [[10.38, 106.33], [10.54, 106.41], [10.69, 106.58], [10.85, 106.61], [10.87, 106.77], [10.95, 106.87], [10.93, 107.24], [10.92, 107.42], [10.93, 108.1]] },
  { so: 13, nhan: [240, 62], duong: [[10.81, 106.71], [10.98, 106.67], [11.15, 106.6], [11.42, 106.62], [11.65, 106.6]] },
  { so: 22, nhan: [142, 150], duong: [[10.85, 106.61], [10.97, 106.49], [11.03, 106.36], [11.08, 106.27], [11.07, 106.18]] },
  { so: 51, nhan: [334, 262], duong: [[10.95, 106.87], [10.78, 106.95], [10.59, 107.05], [10.5, 107.17], [10.37, 107.09]] },
].map((q) => ({ ...q, d: duongCong(q.duong) }));

const [TSN_X, TSN_Y] = diem([10.818, 106.652]);
const [CL_X, CL_Y] = diem([10.757, 106.79]);

// Đường bay và đường biển đi ra khỏi khung hình
const DUONG_RA = [
  `M${TSN_X} ${TSN_Y}Q360 60 600 40`,
  `M${TSN_X} ${TSN_Y}Q400 190 600 250`,
  `M${CL_X} ${CL_Y}Q380 330 600 470`,
  `M${CL_X} ${CL_Y}Q300 420 420 720`,
  `M${TSN_X} ${TSN_Y}Q180 420 90 720`,
];

const TINH_GIAP_RANH = ['Tây Ninh', 'Đồng Nai', 'Lâm Đồng', 'Đồng Tháp'];

const TEN_TINH = [
  ['Tây Ninh', 112, 98],
  ['Đồng Nai', 318, 84],
  ['Lâm Đồng', 466, 112],
  ['Đồng Tháp', 118, 288],
  ['Vĩnh Long', 150, 392],
  ['Cần Thơ', 58, 446],
];

// lop: phần đang được chọn (hl1 đến hl4), quyết định lớp nào sáng lên
export default function BanDoTuongTac({ lop }) {
  const { t } = useTranslation();
  const nhan = (khoa) => t(`geography_page.location.${khoa}`);
  const lopGiapRanh = (ten) => (TINH_GIAP_RANH.includes(ten) ? ' vt-bd-giap' : '');

  return (
    <svg className="vt-bd" data-lop={lop} viewBox={`0 0 ${rong} ${cao}`} role="img" aria-label={nhan('map_label')}>
      <path className="vt-bd-dat vt-bd-ngoai" d={CAM_PU_CHIA} />
      {Object.entries(TINH_LAN_CAN).map(([ten, d]) => (
        <path key={ten} className={`vt-bd-dat${lopGiapRanh(ten)}`} d={d} />
      ))}
      <path className="vt-bd-tphcm" d={TP_HCM} />

      <g className="vt-bd-lop vt-bd-song">
        <path d={SONG_SAI_GON} pathLength="1" />
        <path d={SONG_DONG_NAI} pathLength="1" />
        <text className="vt-bd-neo-phai" x={172} y={146}>{nhan('map_river_sg')}</text>
        <text x={330} y={150}>{nhan('map_river_dn')}</text>
      </g>

      <g className="vt-bd-lop vt-bd-duong">
        {QUOC_LO.map(({ so, d }) => (
          <path key={so} d={d} pathLength="1" />
        ))}
        {QUOC_LO.map(({ so, nhan: [x, y] }) => (
          <text key={so} x={x} y={y}>{`${nhan('map_road')}${so}`}</text>
        ))}
        <circle cx={TSN_X} cy={TSN_Y} r="6" />
        <circle cx={CL_X} cy={CL_Y} r="6" />
        <text className="vt-bd-moc vt-bd-neo-phai" x={TSN_X - 12} y={TSN_Y + 4}>{nhan('map_airport')}</text>
        <text className="vt-bd-moc" x={CL_X + 12} y={CL_Y + 7}>{nhan('map_port')}</text>
      </g>

      <g className="vt-bd-lop vt-bd-ra">
        {DUONG_RA.map((d, i) => (
          <g key={d}>
            <path d={d} />
            <circle r="4.5">
              <animateMotion dur={`${3.4 + i * 0.5}s`} repeatCount="indefinite" path={d} />
            </circle>
          </g>
        ))}
        {[0, 1, 2].map((i) => (
          <circle key={i} className="vt-bd-song-toa" cx={(TSN_X + CL_X) / 2} cy={(TSN_Y + CL_Y) / 2} r="46" style={{ animationDelay: `${i * 0.9}s` }} />
        ))}
      </g>

      <g className="vt-bd-ten">
        {TEN_TINH.map(([ten, x, y]) => (
          <text key={ten} className={lopGiapRanh(ten).trim() || undefined} x={x} y={y}>{ten}</text>
        ))}
        <text className="vt-bd-ten-tphcm" x={233} y={132}>{nhan('highlight')}</text>
        <text className="vt-bd-ten-bien" x={392} y={440}>{nhan('map_sea')}</text>
        <text className="vt-bd-neo-trai" x={242} y={637}>Côn Đảo</text>
      </g>
    </svg>
  );
}
