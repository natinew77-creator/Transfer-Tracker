import AdvisorChat from './AdvisorChat';

interface AdvisorTabProps {
    courses: any[];
    onboardingData: any;
}

const AdvisorTab = ({ courses, onboardingData }: AdvisorTabProps) => {
    return (
        <div className="space-y-6">
            <AdvisorChat courses={courses} onboardingData={onboardingData} />
        </div>
    );
};

export default AdvisorTab;
