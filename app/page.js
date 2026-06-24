'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';

export default function BookingApp() {
  const [mounted, setMounted] = useState(false);
  const [view, setView] = useState('booking');
  const [bookings, setBookings] = useState([
    { id: 1, name: 'ชัยวาล', company: 'DC', product: 'Marketing', tiktok: 'DC', date: 'พฤหัส 2 ก.ค. 2569', time: '16:00-16:30', lineId: '@1234', preferredDateTime: 'วันจันทร์-ศุกร์ เวลา 14:00-16:00' },
  ]);

  const [formData, setFormData] = useState({
    name: '',
    title: '',
    company: '',
    product: '',
    tiktok: '',
    targetMarket: '',
    lineId: '',
    phone: '',
    preferredDateTime: '',
    selectedSlot: ''
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const availableSlots = [
    { date: 'อังคาร 30 มิ.ย. 2569', times: ['15:00-15:30', '16:00-16:30', '17:00-17:30'] },
    { date: 'พุธ 1 ก.ค. 2569', times: ['10:00-10:30', '11:00-11:30', '14:00-14:30', '15:00-15:30', '16:00-16:30'] },
    { date: 'พฤหัส 2 ก.ค. 2569', times: ['10:00-10:30', '11:00-11:30', '14:00-14:30', '15:00-15:30', '16:00-16:30'] },
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSlotSelect = (date, time) => {
    setFormData(prev => ({ ...prev, selectedSlot: `${date} ${time}` }));
  };

  const handleBook = async () => {
    if (!formData.name || !formData.company || !formData.selectedSlot) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    const [date, time] = formData.selectedSlot.rsplit(' ', 1);
    const bookingData = {
      name: formData.name,
      company: formData.company,
      product: formData.product,
      tiktok: formData.tiktok,
      bookedDateTime: `${date} ${time}`,
      lineId: formData.lineId,
      preferredDateTime: formData.preferredDateTime,
    };

    try {
      const response = await fetch('https://script.google.com/macros/s/AKfycbz62xALlPASI5DBwNHPq-gudpIwMS4OS_kVhVgrcOKW6edRz8niqSyNN1nUVU8Gj3PN/exec', {
        method: 'POST',
        body: JSON.stringify(bookingData)
      });

      const result = await response.json();
      
      if (result.success) {
        const newBooking = {
          id: Math.max(...bookings.map(b => b.id), 0) + 1,
          name: formData.name,
          company: formData.company,
          product: formData.product,
          tiktok: formData.tiktok,
          date: date,
          time: time,
          lineId: formData.lineId,
          preferredDateTime: formData.preferredDateTime,
        };
        setBookings([...bookings, newBooking]);
        setFormData({ name: '', title: '', company: '', product: '', tiktok: '', targetMarket: '', lineId: '', phone: '', preferredDateTime: '', selectedSlot: '' });
        alert('จองเวลาสำเร็จ! ✅ (บันทึกไปยัง Google Sheet แล้ว)');
      } else {
        alert('เกิดข้อผิดพลาด: ' + result.error);
      }
    } catch (error) {
      alert('ไม่สามารถเชื่อมต่อได้: ' + error.message);
    }
  };

  const deleteBooking = (id) => {
    if (confirm('ต้องการลบการจองนี้หรือไม่?')) {
      setBookings(bookings.filter(b => b.id !== id));
    }
  };

  const exportCSV = () => {
    const headers = ['ชื่อ', 'บริษัท', 'ผลิตภัณฑ์', 'TikTok', 'วันเวลาที่จอง', 'LINE ID', 'วัน-เวลา ที่ต้องการปรึกษา'];
    const rows = bookings.map(b => [b.name, b.company, b.product, b.tiktok, `${b.date} ${b.time}`, b.lineId, b.preferredDateTime]);
    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'bookings.csv';
    link.click();
  };

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">DigiConnect Consulting</h1>
              <p className="text-sm text-blue-600 mt-1">จองเวลาปรึกษาการตลาด</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setView('booking')}
                className={`px-4 py-2 rounded-md font-medium transition ${
                  view === 'booking'
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Booking
              </button>
              <button
                onClick={() => setView('admin')}
                className={`px-4 py-2 rounded-md font-medium transition ${
                  view === 'admin'
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {view === 'booking' ? (
          <div className="max-w-2xl">
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">ชื่อ</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">คำนำหน้า</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">บริษัท</label>
                <input
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">ผลิตภัณฑ์/บริการ</label>
                <input
                  type="text"
                  name="product"
                  value={formData.product}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">TikTok</label>
                <input
                  type="text"
                  name="tiktok"
                  value={formData.tiktok}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Target Market</label>
                <input
                  type="text"
                  name="targetMarket"
                  value={formData.targetMarket}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">LINE ID</label>
                <input
                  type="text"
                  name="lineId"
                  value={formData.lineId}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">เบอร์โทรศัพท์</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">วัน-เวลา ที่ต้องการปรึกษา</label>
              <textarea
                name="preferredDateTime"
                value={formData.preferredDateTime}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500"
                placeholder="เช่น วันจันทร์-ศุกร์ เวลา 14:00-16:00"
                rows="2"
              />
            </div>

            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">เลือกเวลาจอง</h2>
              {availableSlots.map((slot, idx) => (
                <div key={idx} className="mb-6">
                  <h3 className="text-sm font-medium text-gray-600 mb-3">{slot.date}</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {slot.times.map((time) => (
                      <button
                        key={time}
                        onClick={() => handleSlotSelect(slot.date, time)}
                        className={`px-4 py-3 rounded-md text-sm font-medium transition ${
                          formData.selectedSlot === `${slot.date} ${time}`
                            ? 'bg-gray-900 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={handleBook}
              className="w-full bg-gray-900 text-white py-3 rounded-md font-semibold hover:bg-gray-800 transition"
            >
              จองเวลา →
            </button>
          </div>
        ) : (
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">การจองทั้งหมด</h2>
                <p className="text-sm text-gray-500 mt-1">จอง: {bookings.length}</p>
              </div>
              <button
                onClick={exportCSV}
                className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-md font-medium hover:bg-gray-800 transition"
              >
                ⬇ Export CSV
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">ชื่อ</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">บริษัท</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">ผลิตภัณฑ์</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">TikTok</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">วันเวลาที่จอง</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">LINE ID</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">วัน-เวลา ที่ต้องการปรึกษา</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700"></th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-900">{booking.name}</td>
                      <td className="py-3 px-4 text-gray-700">{booking.company}</td>
                      <td className="py-3 px-4 text-blue-600">{booking.product}</td>
                      <td className="py-3 px-4 text-gray-700">{booking.tiktok}</td>
                      <td className="py-3 px-4 text-gray-700">{booking.date} {booking.time}</td>
                      <td className="py-3 px-4 text-gray-700">{booking.lineId}</td>
                      <td className="py-3 px-4 text-gray-700 text-xs">{booking.preferredDateTime}</td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => deleteBooking(booking.id)}
                          className="text-red-600 hover:text-red-800 transition p-1"
                          title="ลบการจอง"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}