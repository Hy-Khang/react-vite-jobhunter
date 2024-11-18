import { Tabs } from 'antd';
import type { MenuProps, TabsProps } from 'antd';
import JobPage from './job';
import SkillPage from './skill';
import Access from '@/components/share/access';
import { ALL_PERMISSIONS } from '@/config/permissions';
import { useEffect, useState } from 'react';
import { useAppSelector } from '@/redux/hooks';

const JobTabs = () => {
    const onChange = (key: string) => {
        // console.log(key);
    };

    const permissions = useAppSelector(state => state.account.user.role.permissions);
    const [jobItems, setJobItems] = useState<TabsProps['items']>([]);

    useEffect(() => {
        const ACL_ENABLE = import.meta.env.VITE_ACL_ENABLE;
        if (permissions?.length || ACL_ENABLE === 'false') {

            const viewJob = permissions?.find(item =>
            (item.apiPath === ALL_PERMISSIONS.JOBS.GET_PAGINATE.apiPath
                && item.method === ALL_PERMISSIONS.JOBS.GET_PAGINATE.method)
            )

            const full = [
                {
                    key: '1',
                    label: 'Manage Jobs',
                    children: <JobPage />,
                },
                ...(viewJob || ACL_ENABLE === 'false' ? [{
                    key: '2',
                    label: 'Manage Skills',
                    children:
                        <Access permission={[ALL_PERMISSIONS.JOBS.GET_PAGINATE]}>
                            <SkillPage />
                        </Access>
                    ,
                }] : []),

            ];

            setJobItems(full);
        }
    }, [permissions])

    return (
        <div>
            <Access
                permission={[ALL_PERMISSIONS.JOBS.GET_PAGINATE, ALL_PERMISSIONS.JOBS.GET_PAGINATE_BY_COMPANY]}
            >
                <Tabs
                    defaultActiveKey="1"
                    items={jobItems}
                    onChange={onChange}
                />
            </Access>
        </div>
    );
}

export default JobTabs;