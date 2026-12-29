-- Correct two confirmed Persian spelling issues without changing product identifiers or other product data.
-- Idempotent: the old phrase is replaced only while it is still present.
UPDATE products
SET name = replace(name, 'دو طرفه کی برد', 'کیبورد دوطرفه'),
    updated_at = CAST(strftime('%s', 'now') AS INTEGER) * 1000
WHERE code = 13 AND name LIKE '%دو طرفه کی برد%';

UPDATE products
SET name = replace(name, 'بزرگ نمایی', 'بزرگ‌نمایی'),
    updated_at = CAST(strftime('%s', 'now') AS INTEGER) * 1000
WHERE code = 17 AND name LIKE '%بزرگ نمایی%';
