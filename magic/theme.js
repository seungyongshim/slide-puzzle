window.THEME = {
  storage: 'slide-best-magic-',
  confetti: ['#f2c96d', '#c99bff', '#6fd3ff', '#fff', '#ffe9b0'],
  wave: 'sine',
  win: [784, 988, 1175, 1568, 1976, 2349],
  pictures: [
    ['castle', '달빛 마법성'], ['owl', '부엉이 우편'], ['potion', '물약 교실'],
    ['library', '떠다니는 도서관'], ['broom', '빗자루 비행'], ['dragon', '아기 용의 알'],
  ].map(([file, name]) => ({ name, src: `images/${file}.svg`, note: '이 게임을 위해 직접 그린 그림입니다.' })),
};
