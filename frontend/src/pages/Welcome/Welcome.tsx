import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Typography, Button, Card } from 'antd';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from '../../components/ThemeToggle/ThemeToggle';
import { LoginForm } from './LoginForm';
import styles from './Welcome.module.scss';

const { Title, Paragraph } = Typography;

export function Welcome() {
  const { t } = useTranslation('common');
  const auth = useAuth();
  const [showLogin, setShowLogin] = useState(false);

  return (
    <div className={styles.welcomePage}>
      <div className={styles.themeToggleWrapper}>
        <ThemeToggle />
      </div>
      <Title>{t('welcome.title')}</Title>
      <Paragraph>{t('welcome.subtitle')}</Paragraph>
      <div className={styles.actions}>
        {!auth.user && !showLogin && (
          <Button
            type="primary"
            onClick={() => setShowLogin(true)}
          >
            {t('welcome.loginButton')}
          </Button>
        )}
        {auth.user && (
          <Link to="/proveedores">
            <Button type="primary">{t('welcome.providersButton')}</Button>
          </Link>
        )}
      </div>
      {!auth.user && (
        <div className={`${styles.loginPanel} ${showLogin ? styles.loginPanelOpen : ''}`}>
          <Card className={styles.loginCard}>
            <LoginForm />
          </Card>
        </div>
      )}
    </div>
  );
}
