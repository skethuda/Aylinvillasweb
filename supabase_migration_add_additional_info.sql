-- Supabase'de site_settings tablosuna additional_info kolonu eklemek için
-- Bu SQL komutunu Supabase Dashboard > SQL Editor'de çalıştırın

ALTER TABLE site_settings 
ADD COLUMN IF NOT EXISTS additional_info TEXT;

-- Kolon başarıyla eklendikten sonra, 
-- src/pages/admin/settings/page.tsx dosyasındaki yorum satırlarını açın
-- (handleSave fonksiyonunda additional_info ile ilgili satırlar)

