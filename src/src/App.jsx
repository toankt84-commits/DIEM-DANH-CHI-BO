import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';

const h = React.createElement;

const DU_LIEU_DV_MAU = [
  { id: '1', ho_ten: 'Nguyễn Văn A (Bí thư)', so_the_dang: '123456', chuc_vu: 'Bí thư Chi bộ', is_admin: true },
  { id: '2', ho_ten: 'Trần Thị B', so_the_dang: '654321', chuc_vu: 'Phó Bí thư', is_admin: false },
  { id: '3', ho_ten: 'Lê Văn C', so_the_dang: '111222', chuc_vu: 'Đảng viên', is_admin: false }
];

const KY_MAU = {
  id: 'ky-1',
  ten_ky: 'Sinh hoạt định kỳ Tháng 12/2026',
  ngay_to_chuc: '2026-12-16',
  ma_diem_danh: '888999',
  trang_thai: 'DANG_MO'
};

export default function App() {
  const [user, setUser] = useState(null);
  const [soThe, setSoThe] = useState('');
  const [ky, setKy] = useState(() => JSON.parse(localStorage.getItem('cb_ky')) || KY_MAU);
  const [maPin, setMaPin] = useState('');
  const [dsDV, setDsDV] = useState(() => JSON.parse(localStorage.getItem('cb_dv')) || DU_LIEU_DV_MAU);
  const [dsDD, setDsDD] = useState(() => JSON.parse(localStorage.getItem('cb_dd')) || []);
  const [tenKyMoi, setTenKyMoi] = useState('');
  const [tenDVMoi, setTenDVMoi] = useState('');
  const [theDVMoi, setTheDVMoi] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('dang_vien_user');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  useEffect(() => { localStorage.setItem('cb_ky', JSON.stringify(ky)); }, [ky]);
  useEffect(() => { localStorage.setItem('cb_dv', JSON.stringify(dsDV)); }, [dsDV]);
  useEffect(() => { localStorage.setItem('cb_dd', JSON.stringify(dsDD)); }, [dsDD]);

  const dangNhap = (e) => {
    e.preventDefault();
    const timThay = dsDV.find((dv) => dv.so_the_dang === soThe.trim());
    if (!timThay) return alert('Không tìm thấy Số thẻ Đảng! Thử nhập: 123456 hoặc 654321');
    setUser(timThay);
    localStorage.setItem('dang_vien_user', JSON.stringify(timThay));
  };

  const dangXuat = () => { setUser(null); localStorage.removeItem('dang_vien_user'); };

  const daDD = user && ky ? dsDD.some((x) => x.ky_id === ky.id && x.dang_vien_id === user.id) : false;

  const diemDanh = (e) => {
    e.preventDefault();
    if (maPin.trim() !== ky.ma_diem_danh) return alert('Sai mã điểm danh! Mã trên màn hình là: ' + ky.ma_diem_danh);
    setDsDD([...dsDD, { ky_id: ky.id, dang_vien_id: user.id, gio: new Date().toLocaleTimeString('vi-VN') }]);
    setMaPin('');
  };

  const diemDanhHo = (id) => {
    setDsDD([...dsDD, { ky_id: ky.id, dang_vien_id: id, gio: new Date().toLocaleTimeString('vi-VN') + ' (Hộ)' }]);
  };

  const taoKyMoi = (e) => {
    e.preventDefault();
    if (!tenKyMoi.trim()) return;
    const pin = Math.floor(100000 + Math.random() * 900000).toString();
    setKy({ id: 'ky-' + Date.now(), ten_ky: tenKyMoi, ngay_to_chuc: new Date().toISOString().split('T')[0], ma_diem_danh: pin, trang_thai: 'DANG_MO' });
    setTenKyMoi('');
    alert('Đã mở kỳ mới! Mã điểm danh là: ' + pin);
  };

  const themDangVien = (e) => {
    e.preventDefault();
    if (!tenDVMoi.trim() || !theDVMoi.trim()) return;
    setDsDV([...dsDV, { id: 'dv-' + Date.now(), ho_ten: tenDVMoi.trim(), so_the_dang: theDVMoi.trim(), chuc_vu: 'Đảng viên', is_admin: false }]);
    setTenDVMoi('');
    setTheDVMoi('');
  };

  const xuatExcel = () => {
    const rows = dsDV.map((dv, i) => {
      const dd = dsDD.find((x) => x.ky_id === ky.id && x.dang_vien_id === dv.id);
      return { STT: i + 1, 'Họ Tên': dv.ho_ten, 'Số thẻ': dv.so_the_dang, 'Chức vụ': dv.chuc_vu, 'Trạng thái': dd ? 'Có mặt' : 'Vắng', 'Giờ': dd ? dd.gio : '' };
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'DiemDanh');
    XLSX.writeFile(wb, 'Bao_cao_' + ky.ten_ky + '.xlsx');
  };

  const s = {
    box: { maxWidth: '580px', margin: '0 auto', padding: '16px', fontFamily: 'Arial, sans-serif', color: '#222' },
    top: { background: '#b91c1c', color: '#fff', padding: '18px', borderRadius: '12px', textAlign: 'center', marginBottom: '16px' },
    card: { background: '#fff', border: '1px solid #ddd', borderRadius: '12px', padding: '18px', marginBottom: '16px' },
    inp: { width: '100%', padding: '12px', fontSize: '18px', borderRadius: '8px', border: '1px solid #ccc', marginBottom: '12px', boxSizing: 'border-box' },
    btnR: { width: '100%', padding: '14px', fontSize: '17px', fontWeight: 'bold', background: '#b91c1c', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' },
    btnG: { padding: '8px 14px', fontSize: '15px', fontWeight: 'bold', background: '#15803d', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }
  };

  if (!user) {
    return h('div', { style: s.box },
      h('div', { style: s.top }, h('h1', { style: { margin: 0, fontSize: '22px' } }, 'ĐIỂM DANH SINH HOẠT CHI BỘ')),
      h('div', { style: s.card },
        h('h2', { style: { marginTop: 0, fontSize: '19px' } }, 'Đăng nhập Đảng viên'),
        h('form', { onSubmit: dangNhap },
          h('input', { type: 'text', placeholder: 'Nhập Số thẻ Đảng (VD: 123456)', value: soThe, onChange: (e) => setSoThe(e.target.value), style: s.inp }),
          h('button', { type: 'submit', style: s.btnR }, 'VÀO ĐIỂM DANH')
        )
      )
    );
  }

  const dsDDKyNay = dsDD.filter((x) => x.ky_id === ky.id);

  return h('div', { style: s.box },
    h('div', { style: s.top },
      h('h1', { style: { margin: 0, fontSize: '20px' } }, 'SINH HOẠT CHI BỘ ĐIỆN TỬ'),
      h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', fontSize: '14px' } },
        h('span', null, 'Đ/c: ', h('b', null, user.ho_ten), ' (', user.chuc_vu, ')'),
        h('button', { onClick: dangXuat, style: { background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', padding: '5px 10px', borderRadius: '6px', cursor: 'pointer' } }, 'Thoát')
      )
    ),
    h('div', { style: s.card },
      h('div', { style: { background: '#fef2f2', padding: '10px', borderRadius: '8px', marginBottom: '12px', borderLeft: '4px solid #b91c1c' } },
        h('b', { style: { color: '#991b1b', fontSize: '13px' } }, 'KỲ ĐANG MỞ:'),
        h('div', { style: { fontSize: '17px', fontWeight: 'bold' } }, ky.ten_ky)
      ),
      daDD ? h('div', { style: { textAlign: 'center', padding: '16px', background: '#f0fdf4', borderRadius: '8px', color: '#15803d' } },
        h('b', { style: { fontSize: '18px' } }, '✓ ĐÃ ĐIỂM DANH THÀNH CÔNG!')
      ) : h('form', { onSubmit: diemDanh },
        h('input', { type: 'text', placeholder: 'Nhập mã 6 số trên màn hình (VD: 888999)', value: maPin, onChange: (e) => setMaPin(e.target.value), style: { ...s.inp, textAlign: 'center', fontSize: '22px', fontWeight: 'bold' } }),
        h('button', { type: 'submit', style: s.btnR }, 'XÁC NHẬN CÓ MẶT')
      )
    ),
    user.is_admin && h('div', { style: { ...s.card, borderTop: '4px solid #1d4ed8' } },
      h('h2', { style: { marginTop: 0, fontSize: '19px', color: '#1e3a8a' } }, 'Bảng Điều Khiển Chi Ủy'),
      h('div', { style: { textAlign: 'center', padding: '12px', background: '#f8fafc', borderRadius: '8px', marginBottom: '15px' } },
        h('div', { style: { fontSize: '14px', marginBottom: '8px' } }, 'Mã số điểm danh kỳ này:'),
        h('div', { style: { fontSize: '32px', fontWeight: 'bold', color: '#b91c1c', letterSpacing: '5px' } }, ky.ma_diem_danh)
      ),
      h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' } },
        h('span', null, 'Sĩ số: ', h('b', { style: { color: '#15803d', fontSize: '18px' } }, dsDDKyNay.length + '/' + dsDV.length)),
        h('button', { onClick: xuatExcel, style: s.btnG }, 'Xuất Excel')
      ),
      dsDV.map((dv) => {
        const banGhi = dsDDKyNay.find((x) => x.dang_vien_id === dv.id);
        return h('div', { key: dv.id, style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #eee' } },
          h('div', null, h('b', null, dv.ho_ten), h('div', { style: { fontSize: '12px', color: '#666' } }, 'Thẻ: ' + dv.so_the_dang + ' • ' + dv.chuc_vu)),
          banGhi
            ? h('span', { style: { color: '#15803d', fontWeight: 'bold', fontSize: '13px', background: '#dcfce7', padding: '3px 8px', borderRadius: '12px' } }, '✓ Có mặt (' + banGhi.gio + ')')
            : h('button', { onClick: () => diemDanhHo(dv.id), style: { padding: '5px 10px', fontSize: '12px', borderRadius: '6px', border: '1px solid #ccc', cursor: 'pointer' } }, 'Điểm danh hộ')
        );
      }),
      h('form', { onSubmit: themDangVien, style: { marginTop: '20px', paddingTop: '12px', borderTop: '1px dashed #ccc', display: 'flex', gap: '6px' } },
        h('input', { type: 'text', placeholder: 'Họ tên ĐV mới', value: tenDVMoi, onChange: (e) => setTenDVMoi(e.target.value), style: { ...s.inp, marginBottom: 0, fontSize: '15px' } }),
        h('input', { type: 'text', placeholder: 'Số thẻ', value: theDVMoi, onChange: (e) => setTheDVMoi(e.target.value), style: { ...s.inp, marginBottom: 0, fontSize: '15px', width: '130px' } }),
        h('button', { type: 'submit', style: { ...s.btnG, whiteSpace: 'nowrap' } }, '+ Thêm ĐV')
      ),
      h('form', { onSubmit: taoKyMoi, style: { marginTop: '15px', paddingTop: '12px', borderTop: '1px dashed #ccc', display: 'flex', gap: '6px' } },
        h('input', { type: 'text', placeholder: 'Tên kỳ mới (VD: Tháng 01/2027)', value: tenKyMoi, onChange: (e) => setTenKyMoi(e.target.value), style: { ...s.inp, marginBottom: 0, fontSize: '15px' } }),
        h('button', { type: 'submit', style: { ...s.btnR, width: 'auto', whiteSpace: 'nowrap', fontSize: '15px' } }, 'Mở kỳ mới')
      )
    )
  );
}
