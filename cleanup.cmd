@echo off
rem Beyond Walls - one-time cleanup of files left over from earlier versions.
rem Safe to run more than once. Original JPG images are MOVED to _sources\, not deleted.
cd /d "%~dp0"
echo.
echo  Beyond Walls - cleaning up unused files...
echo.

if not exist "_sources" mkdir "_sources"
for %%f in (hero-masterpiece featured-1 featured-2 featured-3 philo-slabs footer-bust) do (
  if exist "src\assets\renders\%%f.jpg" move /y "src\assets\renders\%%f.jpg" "_sources\" >nul
)

rem old renders replaced by .webp
del /q "src\assets\renders\*.jpg" 2>nul
del /q "src\assets\renders\hero-stack.webp" "src\assets\renders\tex-oak.webp" "src\assets\renders\tex-travertine.webp" 2>nul

rem modules from earlier versions (no longer imported anywhere)
del /q "src\components\contact\contact.js" "src\components\hero\hero.js" "src\components\light\light.js" 2>nul
del /q "src\components\showcase\showcase.js" "src\components\scroll-experience\Annotations.js" "src\content\annotations.js" 2>nul
for %%d in (contact hero light showcase) do rd "src\components\%%d" 2>nul

echo  Done. Original images are in _sources\
echo.
pause
