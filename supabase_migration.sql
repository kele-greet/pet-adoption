-- 在 Supabase SQL Editor 中执行此脚本

-- 1. 创建 pets 表
CREATE TABLE IF NOT EXISTS public.pets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  breed TEXT NOT NULL,
  age TEXT NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female')),
  size TEXT NOT NULL DEFAULT '中型',
  health_status TEXT[] DEFAULT '{}',
  description TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  city TEXT NOT NULL DEFAULT '成都',
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'adopted', 'pending')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. 创建 adoption_applications 表
CREATE TABLE IF NOT EXISTS public.adoption_applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  pet_id UUID REFERENCES public.pets(id) ON DELETE CASCADE NOT NULL,
  applicant_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  address TEXT NOT NULL,
  housing_type TEXT NOT NULL,
  has_other_pets BOOLEAN DEFAULT false,
  applicant_age TEXT DEFAULT '',
  applicant_occupation TEXT DEFAULT '',
  experience TEXT DEFAULT '',
  reason TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. 启用 RLS (Row Level Security)
ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.adoption_applications ENABLE ROW LEVEL SECURITY;

-- 4. pets 表的 RLS 策略: 所有人可读
CREATE POLICY "Anyone can read pets" ON public.pets
  FOR SELECT USING (true);

-- 5. pets 表的 RLS 策略: 认证用户可插入
CREATE POLICY "Authenticated users can insert pets" ON public.pets
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- 6. adoption_applications 表的 RLS 策略: 用户只能看自己的申请
CREATE POLICY "Users can read own applications" ON public.adoption_applications
  FOR SELECT USING (auth.uid() = user_id);

-- 7. adoption_applications 表的 RLS 策略: 用户可创建自己的申请
CREATE POLICY "Users can insert own applications" ON public.adoption_applications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 8. 插入示例宠物数据（使用本地SVG图片）
INSERT INTO public.pets (name, breed, age, gender, size, health_status, description, image_url, city, status) VALUES
('布丁', '小型犬', '3个月', 'male', '小型', ARRAY['已驱虫', '已疫苗'], '活泼可爱的混种小狗，非常亲人，喜欢和小朋友一起玩耍。', '/pets/dog1.svg', '成都', 'available'),
('芝麻', '英国短毛猫', '1岁', 'female', '小型', ARRAY['已绝育', '已驱虫', '已疫苗'], '优雅安静的英国短毛猫，毛色漂亮，性格温顺独立。', '/pets/cat1.svg', '北京', 'available'),
('乐乐', '中型犬', '2岁', 'male', '中型', ARRAY['已绝育', '已疫苗'], '热情开朗的混种犬，聪明好训练，非常适合家庭陪伴。', '/pets/dog2.svg', '成都', 'available'),
('雪球', '波斯猫', '4岁', 'female', '小型', ARRAY['已绝育', '已驱虫', '体检健康'], '纯白波斯猫，性格温顺粘人，喜欢安静的环境，适合室内饲养。', '/pets/cat2.svg', '上海', 'available'),
('豆豆', '金毛寻回犬', '2岁', 'male', '中型', ARRAY['已绝育', '已驱虫', '体检健康'], '性格温顺，爱亲近人，非常聪明，适合有小孩的家庭。豆豆在救助站表现得非常乖巧，不乱吠叫，喜欢和人类互动，尤其喜欢被抚摸肚子。', '/pets/dog3.svg', '成都', 'available'),
('小黄', '中华田园犬', '1岁', 'male', '中型', ARRAY['已驱虫', '已疫苗'], '聪明忠诚的中华田园犬，看家护院好帮手，身体健康活泼。', '/pets/dog4.svg', '杭州', 'available'),
('咪咪', '橘猫', '8个月', 'female', '小型', ARRAY['已驱虫', '体检健康'], '可爱的橘猫妹妹，爱吃爱睡，性格软萌，适合新手养猫。', '/pets/cat3.svg', '成都', 'available');
