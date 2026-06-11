import { Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Layout, Button, Typography } from 'antd';
import { useAuth } from '../../context/AuthContext';
import styles from './AppLayout.module.scss';

const { Header, Content } = Layout;
const { Text } = Typography;

export function AppLayout() {
  const { t } = useTranslation('proveedores');
  const navigate = useNavigate();
  const auth = useAuth();

  function onLogoutClick() {
    auth.logout();
    navigate('/login');
  }

  return (
    <Layout className={styles.appLayout}>
      <Header className={styles.header}>
        <Text className={styles.username}>{auth.user?.username}</Text>
        <Button onClick={onLogoutClick}>{t('logout')}</Button>
      </Header>
      <Content className={styles.content}>
        <Outlet />
      </Content>
    </Layout>
  );
}
