import React from 'react';

interface ContainerTemplateProps {
  title?: string;
  children: React.ReactNode;
  additionalContainerClass?: string;
}

function ContainerTemplate({
  title,
  children,
  additionalContainerClass,
}: ContainerTemplateProps) {
  return (
    <div className={`container-template ${additionalContainerClass}`}>
      {title && (
        <h1>
          <span className="container-template-title">
            {title}
          </span>
        </h1>
      )}
      {children}
    </div>
  );
}

export default ContainerTemplate;
