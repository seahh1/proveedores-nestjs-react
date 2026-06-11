import { Button, Tooltip } from 'antd';
import { SunOutlined, MoonOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../context/ThemeContext';
import styles from './ThemeToggle.module.scss';

export function ThemeToggle() {
  const { t } = useTranslation('common');
  const { theme, toggleTheme } = useTheme();

  if (theme === 'dark') {
    return (
      <Tooltip title={t('theme.light')}>
        <Button
          className={styles.themeToggle}
          shape="circle"
          icon={<SunOutlined />}
          onClick={toggleTheme}
        />
      </Tooltip>
    );
  }

  return (
    <Tooltip title={t('theme.dark')}>
      <Button
        className={styles.themeToggle}
        shape="circle"
        icon={<MoonOutlined />}
        onClick={toggleTheme}
      />
    </Tooltip>
  );
}
