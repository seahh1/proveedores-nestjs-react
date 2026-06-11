import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Table, Button, Modal, Popconfirm, Typography, Form } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  getProveedores,
  createProveedor,
  updateProveedor,
  deleteProveedor,
} from '../../api/proveedores.api';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/auth';
import type { Proveedor, ProveedorFormValues } from '../../types/proveedor';
import { ProveedorForm } from './ProveedorForm';
import styles from './Proveedores.module.scss';

const { Title } = Typography;

export function Proveedores() {
  const { t } = useTranslation('proveedores');
  const auth = useAuth();
  const [form] = Form.useForm<ProveedorFormValues>();

  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const isAdmin = auth.user?.role === UserRole.ADMIN;

  async function loadProveedores() {
    setLoading(true);
    try {
      const data = await getProveedores();
      setProveedores(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProveedores();
  }, []);

  function openCreateModal() {
    setEditingId(null);
    form.resetFields();
    setModalOpen(true);
  }

  function openEditModal(proveedor: Proveedor) {
    setEditingId(proveedor.id);
    form.setFieldsValue(proveedor);
    setModalOpen(true);
  }

  async function onFormFinish(values: ProveedorFormValues) {
    if (editingId) {
      await updateProveedor(editingId, values);
    } else {
      await createProveedor(values);
    }
    setModalOpen(false);
    await loadProveedores();
  }

  async function onDelete(id: string) {
    await deleteProveedor(id);
    await loadProveedores();
  }

  const columns: ColumnsType<Proveedor> = [
    { title: t('nombreOrazonSocial'), dataIndex: 'nombreOrazonSocial' },
    { title: t('rfc'), dataIndex: 'rfc' },
    { title: t('email'), dataIndex: 'email' },
    { title: t('telefono'), dataIndex: 'telefono' },
  ];

  const actionsColumn: ColumnsType<Proveedor>[number] = {
    title: t('actions'),
    dataIndex: 'id',
    render: (_value, record) => (
      <>
        <Button
          type="link"
          onClick={() => openEditModal(record)}
        >
          {t('edit')}
        </Button>
        <Popconfirm
          title={t('delete')}
          onConfirm={() => onDelete(record.id)}
        >
          <Button
            type="link"
            danger
          >
            {t('delete')}
          </Button>
        </Popconfirm>
      </>
    ),
  };

  if (isAdmin) {
    columns.push(actionsColumn);
  }

  return (
    <div>
      <div className={styles.header}>
        <Title level={3}>{t('listTitle')}</Title>
        {isAdmin && (
          <Button
            type="primary"
            onClick={openCreateModal}
          >
            {t('create')}
          </Button>
        )}
      </div>
      <Table
        rowKey="id"
        loading={loading}
        dataSource={proveedores}
        columns={columns}
        pagination={false}
      />
      <Modal
        title={editingId ? t('formTitleEdit') : t('formTitleCreate')}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        okText={t('save')}
        cancelText={t('cancel')}
      >
        <ProveedorForm form={form} onFinish={onFormFinish} />
      </Modal>
    </div>
  );
}
