const today = new Date();
const years = Math.max(0, today.getFullYear() - 2019 - (today.getMonth() < 3 ? 1 : 0));
const forms = { one: 'год', few: 'года', many: 'лет', other: 'лет' };
const unit = forms[new Intl.PluralRules('ru').select(years)];
document.getElementById('experience-title').textContent =
  `Опыт ${years.toLocaleString('ru-RU')} ${unit}`;
