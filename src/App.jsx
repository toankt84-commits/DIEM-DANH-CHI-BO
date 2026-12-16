import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import * as XLSX from 'xlsx';

const h = React.createElement;

export default function App() {
  const [user, setUser] = useState(null);
  const [soThe, setSoThe] = useState('');
  const [ky, setKy] = useState(null);
  const [maPin, setMaPin] = useState('');
  const [daDD, setDaDD] = useState(false);
  const [dsDD, setDsDD] = useState([]);
  const [dsDV, setDsDV] = useState([]);
  const [tenKyMoi, setTenKyMoi] = useState('');
  const [tenDVMoi, setTenDVMoi] = useState('');
  const [theDVMoi, setTheDVMoi] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('dang_vien_user');
    if (saved) setUser(JSON.parse(saved));
    taiKy();
  }, []);

  useEffect(() => {
    if (user && ky) { kiemTraDD(); if (user.is_admin) taiQuanTri(); }
  }, [user, ky]);

  const taiKy = async () => {
    const { data } = await supabase.from('ky_sinh_hoat').select('*').eq('trang_thai', 'DANG_MO').order('ngay_to_chuc', { ascending: false }).limit(1).single();
    if (data) setKy(data);
  };

  const dangNhap = async (e) => {
    e.preventDefault();
    if (!soThe.trim()) return;
    setLoading(true);
    const { data, error } = await supabase.from('dang_vien').select('*').eq('so_the_dang', soThe.trim()).single();
    setLoading(false);
    if (error || !data) alert('Không tìm thấy Số thẻ Đảng!');
    else { setUser(data); localStorage.setItem('dang_vien_user', JSON.stringify(data)); }
  };

  const dangXuat = () => { setUser(null); setDaDD(false); localStorage.removeItem('dang_vien_user'); };

  const kiemTraDD = async () => {
    const { data } = await supabase.from('diem_danh').select('*').eq('ky_id', ky.id).eq('dang_vien_id', user.id).single();
    if (data) setDaDD(true);
  };

  const diemDanh = async (e) => {
    e.preventDefault();
    if (maPin.trim() !== ky.ma_diem_danh) return alert('Sai mã điểm danh!');
    setLoading(true);
    const { error } = await supabase.from('diem_danh').insert([{ ky_id: ky.id, dang_vien_id: user.id, trang_thai: 'CO_MAT' }]);
    setLoading(false);
    if (!error) { setDaDD(true); if (user.is_admin) taiQuanTri(); }
    else alert('Đã điểm danh rồi!');
  };

  const taiQuanTri = async () => {
    const { data: dv } = await supabase.from('dang_vien').select('*').order('ho_ten');
    const { data: dd } = await supabase.from('diem_danh').select('*').eq('ky_id', ky.id);
    if (dv) setDsDV(dv);
    if (dd) setDsDD(dd);
  };

  const taoKyMoi = async (e) => {
    e.preventDefault();
    if (!tenKyMoi.trim()) return;
    await supabase.from('ky_sinh_hoat').update({ trang_thai: 'DA_KHOA' }).eq('trang_thai', 'DANG_MO');
    const pin = Math.floor(100000 + Math.random() * 900000).toString();
    const { data } = await supabase.from('ky_sinh_hoat').insert([{ ten_ky: tenKyMoi, ngay_to_chuc: new Date().toISOString().split('T')[0], ma_diem_danh: pin, trang_thai: 'DANG_MO' }]).select().single();
    if (data) { setKy(data); setTenKyMoi(''); setDaDD(false); setDsDD([]); alert('Đã mở kỳ mới! Mã: ' + pin); }
  };

  const themDV = async (e) => {
    e.preventDefault();
    if (!tenDVMoi.trim() || !theDVMoi.trim()) return;
    const { error } = await supabase.from('dang_vien').insert([{ ho_ten: tenDVMoi.trim(), so_the_dang: theDVMoi.trim(), chuc_vu: 'Đảng viên', is_admin: false }]);
    if (!error) { setTenDVMoi(''); setTheDVMoi(''); taiQuanTri(); alert('Đã thêm Đảng viên!'); }
    else alert('Số thẻ Đảng đã tồn tại!');
  };

  const diemDanhHo = async (id) => {
    const { error } = await supabase.from('diem_danh').insert([{ ky_id: ky.id, dang_vien_id: id, trang_thai: 'CO_MAT', ly_do_vang: 'Điểm danh hộ' }]);
    if (!error) taiQuanTri();
  };

  const xuatExcel = () => {
    const rows = dsDV.map((dv, i) => {
      const dd = dsDD.find((x) => x.dang_vien_id === dv.id);
      return { STT: i + 1, 'Họ Tên': dv.ho_ten, 'Số thẻ': dv.so_the_dang, 'Chức vụ': dv.chuc_vu, 'Trạng thái': dd ? 'Có mặt' : 'Vắng', 'Giờ': dd ? new Date(dd.thoi_gian_diem_danh).toLocaleTimeString('vi-VN') : '' };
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

  if (!user) return h('div', { style: s.box },
    h('div', { style: s.top }, h('h1', { style: { margin: 0, fontSize: '22px' } }, 'ĐIỂM DANH SINH HOẠT CHI BỘ')),
    h('div', { style: s.card },
      h('h2', { style: { marginTop: 0, fontSize: '19px' } }, 'Đăng nhập Đảng viên'),
      h('form', { onSubmit: dangNhap },
        h('input', { type: 'text', placeholder: 'Nhập Số thẻ Đảng', value: soThe, onChange: (e) => setSoThe(e.target.value), style: s.inp }),
        h('button', { type: 'submit', style: s.btnR, disabled: loading }, loading ? 'Đang kiểm tra...' : 'VÀO ĐIỂM DANH')
      )
    )
  );

  return h('div', { style: s.box },
    h('div', { style: s.top },
      h('h1', { style: { margin: 0, fontSize: '20px' } }, 'SINH HOẠT CHI BỘ ĐIỆN TỬ'),
      h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', fontSize: '14px' } },
        h('span', null, 'Đ/c: ', h('b', null, user.ho_ten), ' (', user.chuc_vu, ')'),
        h('button', { onClick: dangXuat, style: { background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', padding: '5px 10px', borderRadius: '6px', cursor: 'pointer' } }, 'Thoát')
      )
    ),
    ky ? h('div', { style: s.card },
      h('div', { style: { background: '#fef2f2', padding: '10px', borderRadius: '8px', marginBottom: '12px', borderLeft: '4px solid #b91c1c' } },
        h('b', { style: { color: '#991b1b', fontSize: '13px' } }, 'KỲ ĐANG MỞ:'),
        h('div', { style: { fontSize: '17px', fontWeight: 'bold' } }, ky.ten_ky)
      ),
      daDD ? h('div', { style: { textAlign: 'center', padding: '16px', background: '#f0fdf4', borderRadius: '8px', color: '#15803d' } }, h('b', { style: { fontSize: '18px' } }, '✓ ĐÃ ĐIỂM DANH THÀNH CÔNG!'))
        : h('form', { onSubmit: diemDanh },
            h('input', { type: 'text', placeholder: 'Nhập mã 6 số trên màn hình', value: maPin, onChange: (e) => setMaPin(e.target.value), style: { ...s.inp, textAlign: 'center', fontSize: '22px', fontWeight: 'bold' } }),
            h('button', { type: 'submit', style: s.btnR, disabled: loading }, 'XÁC NHẬN CÓ MẶT')
          )
    ) : h('div', { style: s.card }, 'Chưa có kỳ sinh hoạt nào đang mở.'),
    user.is_admin && h('div', { style: { ...s.card, borderTop: '4px solid #1d4ed8' } },
      h('h2', { style: { marginTop: 0, fontSize: '19px', color: '#1e3a8a' } }, 'Bảng Điều Khiển Chi Ủy'),
      ky && h('div', { style: { textAlign: 'center', padding: '12px', background: '#f8fafc', borderRadius: '8px', marginBottom: '15px' } },
        h('div', { style: { fontSize: '14px', marginBottom: '8px' } }, 'Mã số điểm danh kỳ này:'),
        h('div', { style: { fontSize: '32px', fontWeight: 'bold', color: '#b91c1c', letterSpacing: '5px' } }, ky.ma_diem_danh)
      ),
      h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' } },
        h('span', null, 'Sĩ số: ', h('b', { style: { color: '#15803d', fontSize: '18px' } }, dsDD.length + '/' + dsDV.length)),
        h('div', { style: { display: 'flex', gap: '6px' } },
          h('button', { onClick: taiQuanTri, style: { padding: '8px', borderRadius: '8px', border: '1px solid #ccc', cursor: 'pointer' } }, 'Làm mới'),
          h('button', { onClick: xuatExcel, style: s.btnG }, 'Xuất Excel')
        )
      ),
      dsDV.map((dv) => {
        const coMat = dsDD.some((x) => x.dang_vien_id === dv.id);
        return h('div', { key: dv.id, style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #eee' } },
          h('div', null, h('b', null, dv.ho_ten), h('div', { style: { fontSize: '12px', color: '#666' } }, 'Thẻ: ' + dv.so_the_dang + ' • ' + dv.chuc_vu)),
          coMat ? h('span', { style: { color: '#15803d', fontWeight: 'bold', fontSize: '13px', background: '#dcfce7', padding: '3px 8px', borderRadius: '12px' } }, '✓ Có mặt')
                : h('button', { onClick: () => diemDanhHo(dv.id), style: { padding: '5px 10px', fontSize: '12px', borderRadius: '6px', border: '1px solid #ccc', cursor: 'pointer' } }, 'Điểm danh hộ')
        );
      }),
      h('form', { onSubmit: themDV, style: { marginTop: '20px', paddingTop: '12px', borderTop: '1px dashed #ccc', display: 'flex', gap: '6px' } },
        h('input', { type: 'text', placeholder: 'Họ tên ĐV', value: tenDVMoi, onChange: (e) => setTenDVMoi(e.target.value), style: { ...s.inp, marginBottom: 0, fontSize: '15px' } }),
        h('input', { type: 'text', placeholder: 'Số thẻ', value: theDVMoi, onChange: (e) => setTheDVMoi(e.target.value), style: { ...s.inp, marginBottom: 0, fontSize: '15px', width: '120px' } }),
        h('button', { type: 'submit', style: { ...s.btnG, whiteSpace: 'nowrap' } }, '+ Thêm')
      ),
      h('form', { onSubmit: taoKyMoi, style: { marginTop: '15px', paddingTop: '12px', borderTop: '1px dashed #ccc', display: 'flex', gap: '6px' } },
        h('input', { type: 'text', placeholder: 'Tên kỳ mới', value: tenKyMoi, onChange: (e) => setTenKyMoi(e.target.value), style: { ...s.inp, marginBottom: 0, fontSize: '15px' } }),
        h('button', { type: 'submit', style: { ...s.btnR, width: 'auto', whiteSpace: 'nowrap', fontSize: '15px' } }, 'Mở kỳ mới')
      )
    )
  );
}
