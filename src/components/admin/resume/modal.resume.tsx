import { CheckSquareOutlined, LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import { FooterToolbar, ModalForm, ProCard, ProFormDateRangePicker, ProFormText, ProFormTextArea, ProFormTimePicker } from "@ant-design/pro-components";
import { Col, ConfigProvider, Form, Modal, Row, Upload, message, notification } from "antd";
import 'styles/reset.scss';
import { isMobile } from 'react-device-detect';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { useEffect, useState } from "react";
import { callCreateCompany, callSendEmailResume, callUpdateCompany, callUpdatePermission, callUpdateResumeStatus, callUploadSingleFile } from "@/config/api";
import { ICompany, IResume } from "@/types/backend";
import { v4 as uuidv4 } from 'uuid';
import enUS from 'antd/lib/locale/en_US';
import dayjs from "dayjs";

interface IProps {
    openModal: boolean;
    setOpenModal: (v: boolean) => void;
    dataInit?: IResume | null;
    setDataInit: (v: any) => void;
    reloadTable: () => void;
    setIsSubmit: (v: boolean) => void;
    onClose: (v: boolean) => void;
}

interface ITimeEmail {
    hour: any;
    dateStart: Date,
    dateEnd: Date,
}

const ModalResume = (props: IProps) => {
    const { openModal, setOpenModal, reloadTable, dataInit, setDataInit, setIsSubmit, onClose } = props;
    const [form] = Form.useForm();

    useEffect(() => {
        if (dataInit) {
            form.setFieldValue("status", dataInit.status)
        }
        return () => form.resetFields();
    }, [dataInit])

    const submitPermission = async (valuesForm: any) => {
        const { time, rangeDate } = valuesForm;

        const timeEmail: ITimeEmail = {
            hour: dayjs(time, 'HH:mm:ss').format('HH:mm:ss'),
            dateStart: dayjs(rangeDate[0], 'DD/MM/YYYY').toDate(),
            dateEnd: dayjs(rangeDate[1], 'DD/MM/YYYY').toDate(),
        }

        console.log("Time: ", timeEmail);

        if (dataInit?.id) {
            const res = await callUpdateResumeStatus(dataInit?.id, "APPROVED");
            console.log("id: ", dataInit?.id);
            if (res.data) {
                message.success("Update Resume status thành công!");
                setDataInit(null);
                setOpenModal(false);
                onClose(false);
                reloadTable();
                await callSendEmailResume(dataInit?.id, timeEmail);
            } else {
                notification.error({
                    message: 'Có lỗi xảy ra',
                    description: res.message
                });
            }
            setIsSubmit(false);
        }
    }

    const handleReset = async () => {
        form.resetFields();
        setDataInit(null);
        setOpenModal(false);
        setIsSubmit(false);
        onClose(false);
    }

    return (
        <>
            {openModal &&
                <>
                    <ConfigProvider locale={enUS}>
                        <ModalForm
                            title={<>{"Gửi email cho ứng viên"}</>}
                            open={openModal}
                            modalProps={{
                                onCancel: () => { handleReset() },
                                afterClose:
                                    () => handleReset()
                                ,
                                destroyOnClose: true,
                                width: isMobile ? "100%" : 900,
                                keyboard: false,
                                maskClosable: false,
                                okText: <>{"Gửi"}</>,
                                cancelText: "Hủy"
                            }}
                            scrollToFirstError={true}
                            preserve={false}
                            form={form}
                            onFinish={submitPermission}
                        >
                            <Row gutter={16}>
                                <Col lg={12} md={12} sm={24} xs={24}>
                                    <ProFormTimePicker
                                        name="time"
                                        label="Thời gian"
                                        width="lg"
                                        rules={[{ required: true, message: 'Vui lòng chọn giờ' }]}
                                    />
                                </Col>
                                <Col lg={12} md={12} sm={24} xs={24}>
                                    <ProFormDateRangePicker
                                        name="rangeDate"
                                        label="Từ ngày"
                                        fieldProps={{
                                            format: 'DD/MM/YYYY',

                                        }}
                                        width="lg"
                                        rules={[{ required: true, message: 'Vui lòng chọn ngày' }]}
                                    />
                                </Col>
                            </Row>
                        </ModalForm>
                    </ConfigProvider>
                </>
            }
        </>
    )
}

export default ModalResume;