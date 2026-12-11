-- ⚠️ RESET: deletes ALL users' data (places, postcards, scenes, profiles) and all uploaded photos.
-- Run only when you really want haunts to start from zero. Cannot be undone.
-- After running: Authentication → Users → select all → Delete users, then sign up again in the app.
delete from public.postcards;
delete from public.scenes;
delete from public.places;
delete from public.profiles;
delete from storage.objects where bucket_id = 'photos';
