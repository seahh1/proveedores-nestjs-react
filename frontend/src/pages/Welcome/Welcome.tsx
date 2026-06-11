import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Typography, Button } from 'antd';
import { useAuth } from '../../context/AuthContext';
import styles from './Welcome.module.scss';

const { Title, Paragraph } = Typography;

export function Welcome() {
  const { t } = useTranslation('common');
  const auth = useAuth();

  return (
    <div className={styles.welcomePage}>
      <Title>{t('welcome.title')}</Title>
      <Paragraph>{t('welcome.subtitle')}</Paragraph>
      <div className={styles.actions}>
        {!auth.user && (
          <Link to="/login">
            <Button type="primary">{t('welcome.loginButton')}</Button>
          </Link>
        )}
        {auth.user && (
          <Link to="/proveedores">
            <Button type="primary">{t('welcome.providersButton')}</Button>
          </Link>
        )}
      </div>
    </div>
  );
}
